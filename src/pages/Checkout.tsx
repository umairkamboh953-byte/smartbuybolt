import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ChevronRight, Upload, CreditCard, Banknote, Smartphone, Wallet, CheckCircle2, Copy } from 'lucide-react'
import { useCart } from '../stores/CartContext'
import { useAuth } from '../stores/AuthContext'
import { supabase } from '../lib/supabase'
import { formatPKR, generateOrderNumber, classNames } from '../lib/utils'
import type { PaymentMethod, PaymentSettings, StoreSettings } from '../types'
import EmptyState from '../components/EmptyState'
import { ShoppingBag } from 'lucide-react'

const steps = ['Information', 'Address', 'Payment', 'Review', 'Confirmation']
const pakistanProvinces = ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Gilgit-Baltistan', 'Islamabad Capital Territory', 'Azad Jammu & Kashmir']

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart()
  const { user, profile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const passedDiscount = (location.state as { discount?: number; couponCode?: string })?.discount || 0
  const passedCoupon = (location.state as { couponCode?: string })?.couponCode || null

  const [step, setStep] = useState(0)
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings[]>([])
  const [processing, setProcessing] = useState(false)
  const [completedOrder, setCompletedOrder] = useState<{ orderNumber: string; paymentMethod: PaymentMethod; needsReceipt: boolean } | null>(null)

  const [info, setInfo] = useState({
    name: profile?.full_name || user?.email?.split('@')[0] || '',
    email: user?.email || '',
    phone: profile?.phone || '',
  })
  const [address, setAddress] = useState({
    address: '',
    city: '',
    province: 'Punjab',
    postal_code: '',
  })
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod')
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptUploaded, setReceiptUploaded] = useState(false)

  useEffect(() => {
    supabase.from('store_settings').select('*').limit(1).maybeSingle().then(({ data }) => { if (data) setSettings(data as StoreSettings) })
    supabase.from('payment_settings').select('*').order('method').then(({ data }) => { if (data) setPaymentSettings(data as PaymentSettings[]) })
  }, [])

  if (items.length === 0 && !completedOrder) {
    return <div className="container-app py-16"><EmptyState icon={ShoppingBag} title="Your cart is empty" description="Add some products before checking out" action={<Link to="/shop" className="btn-primary">Browse Products</Link>} /></div>
  }

  const shippingCost = subtotal >= (settings?.free_shipping_threshold || 5000) ? 0 : (settings?.default_shipping_cost || 250)
  const total = subtotal - passedDiscount + shippingCost

  const canProceed = () => {
    if (step === 0) return info.name && info.email && info.phone
    if (step === 1) return address.address && address.city && address.province
    if (step === 2) {
      if (paymentMethod !== 'cod' && !receiptUploaded) return false
      return true
    }
    return true
  }

  const handlePlaceOrder = async () => {
    setProcessing(true)
    const orderNumber = generateOrderNumber()
    const needsReceipt = paymentMethod !== 'cod'

    const orderData = {
      order_number: orderNumber,
      user_id: user?.id || null,
      customer_name: info.name,
      customer_email: info.email,
      customer_phone: info.phone,
      delivery_address: address,
      items: items.map((i) => ({ product_id: i.product_id, name: i.name, slug: i.slug, image: i.image, price: i.price, quantity: i.quantity, color: i.color, size: i.size })),
      subtotal,
      shipping_cost: shippingCost,
      discount: passedDiscount,
      total,
      payment_method: paymentMethod,
      status: needsReceipt ? 'payment_verification_pending' : 'pending',
      coupon_code: passedCoupon,
    }

    const { data, error } = await supabase.from('orders').insert(orderData).select().single()
    if (error) {
      setProcessing(false)
      alert('Failed to place order: ' + error.message)
      return
    }

    if (receiptFile && data) {
      const fileExt = receiptFile.name.split('.').pop()
      const fileName = `receipts/${data.id}/${Date.now()}.${fileExt}`
      const { error: uploadError } = await supabase.storage.from('payment-receipts').upload(fileName, receiptFile)
      if (!uploadError) {
        const { data: { publicUrl } } = supabase.storage.from('payment-receipts').getPublicUrl(fileName)
        await supabase.from('payment_receipts').insert({ order_id: data.id, user_id: user?.id, file_url: publicUrl, file_name: receiptFile.name })
      }
    }

    if (passedCoupon) {
      supabase.rpc('increment_coupon_usage', { coupon_code: passedCoupon }).then(() => {})
    }

    clearCart()
    setCompletedOrder({ orderNumber, paymentMethod, needsReceipt })
    setStep(4)
    setProcessing(false)
  }

  const activePayment = paymentSettings.find((p) => p.method === paymentMethod)

  return (
    <div className="container-app py-8">
      <h1 className="text-2xl font-bold sm:text-3xl">Checkout</h1>

      {/* Stepper */}
      <div className="mt-6 flex items-center gap-1 overflow-x-auto scrollbar-hide">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-1 shrink-0">
            <div className={classNames('flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors', i === step ? 'bg-brand-600 text-white' : i < step ? 'bg-success-100 text-success-700' : 'bg-gray-100 text-gray-500')}>
              {i < step ? <Check className="h-3.5 w-3.5" /> : <span>{i + 1}</span>}
              {s}
            </div>
            {i < steps.length - 1 && <ChevronRight className="h-4 w-4 text-gray-300" />}
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
              {step === 0 && (
                <div className="card p-6">
                  <h2 className="text-lg font-bold">Customer Information</h2>
                  <div className="mt-4 space-y-4">
                    <div><label className="text-sm font-medium text-gray-700">Full Name</label><input value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} className="input-field mt-1" /></div>
                    <div><label className="text-sm font-medium text-gray-700">Email</label><input type="email" value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} className="input-field mt-1" /></div>
                    <div><label className="text-sm font-medium text-gray-700">Phone Number</label><input value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} placeholder="03XX XXXXXXX" className="input-field mt-1" /></div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="card p-6">
                  <h2 className="text-lg font-bold">Delivery Address</h2>
                  <div className="mt-4 space-y-4">
                    <div><label className="text-sm font-medium text-gray-700">Street Address</label><input value={address.address} onChange={(e) => setAddress({ ...address, address: e.target.value })} className="input-field mt-1" placeholder="House #, Street, Area" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="text-sm font-medium text-gray-700">City</label><input value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="input-field mt-1" /></div>
                      <div><label className="text-sm font-medium text-gray-700">Province</label>
                        <select value={address.province} onChange={(e) => setAddress({ ...address, province: e.target.value })} className="input-field mt-1">{pakistanProvinces.map((p) => <option key={p}>{p}</option>)}</select>
                      </div>
                    </div>
                    <div><label className="text-sm font-medium text-gray-700">Postal Code</label><input value={address.postal_code} onChange={(e) => setAddress({ ...address, postal_code: e.target.value })} className="input-field mt-1" /></div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="card p-6">
                  <h2 className="text-lg font-bold">Payment Method</h2>
                  <div className="mt-4 space-y-3">
                    {paymentSettings.filter((p) => p.is_active).map((p) => (
                      <label key={p.method} className={classNames('flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 transition-all', paymentMethod === p.method ? 'border-brand-600 bg-brand-50' : 'border-gray-200 hover:border-gray-300')}>
                        <input type="radio" name="payment" checked={paymentMethod === p.method} onChange={() => setPaymentMethod(p.method)} className="h-4 w-4 text-brand-600" />
                        <PaymentIcon method={p.method} />
                        <div className="flex-1">
                          <p className="text-sm font-semibold capitalize">{p.method === 'cod' ? 'Cash on Delivery' : p.method === 'bank_transfer' ? 'Bank Transfer' : p.method}</p>
                          <p className="text-xs text-gray-500">{p.instructions?.slice(0, 80)}...</p>
                        </div>
                      </label>
                    ))}
                  </div>

                  {paymentMethod !== 'cod' && activePayment && (
                    <div className="mt-6 rounded-xl bg-gray-50 p-4">
                      <h3 className="text-sm font-semibold">Payment Instructions</h3>
                      <p className="mt-2 text-sm text-gray-600">{activePayment.instructions}</p>
                      {activePayment.account_title && <div className="mt-3 flex items-center justify-between rounded-lg bg-white p-3"><div><p className="text-xs text-gray-500">Account Title</p><p className="text-sm font-semibold">{activePayment.account_title}</p></div><button onClick={() => navigator.clipboard.writeText(activePayment.account_title || '')} className="text-gray-400 hover:text-gray-600"><Copy className="h-4 w-4" /></button></div>}
                      {activePayment.account_number && <div className="mt-2 flex items-center justify-between rounded-lg bg-white p-3"><div><p className="text-xs text-gray-500">Account Number</p><p className="text-sm font-semibold">{activePayment.account_number}</p></div><button onClick={() => navigator.clipboard.writeText(activePayment.account_number || '')} className="text-gray-400 hover:text-gray-600"><Copy className="h-4 w-4" /></button></div>}
                      {activePayment.bank_name && <div className="mt-2 flex items-center justify-between rounded-lg bg-white p-3"><div><p className="text-xs text-gray-500">Bank</p><p className="text-sm font-semibold">{activePayment.bank_name}</p></div></div>}
                      <div className="mt-4">
                        <p className="text-sm font-semibold">Upload Payment Receipt</p>
                        <p className="mt-1 text-xs text-gray-500">Amount to pay: <span className="font-bold text-brand-600">{formatPKR(total)}</span></p>
                        <label className="mt-2 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 p-6 hover:border-brand-500">
                          {receiptFile ? (
                            <><CheckCircle2 className="h-8 w-8 text-success-500" /><span className="text-sm font-medium text-success-600">{receiptFile.name}</span><span className="text-xs text-gray-500">Click to change</span></>
                          ) : (
                            <><Upload className="h-8 w-8 text-gray-400" /><span className="text-sm text-gray-600">Click to upload receipt/screenshot</span><span className="text-xs text-gray-400">PNG, JPG up to 5MB</span></>
                          )}
                          <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setReceiptFile(f); setReceiptUploaded(true) } }} />
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="card p-6">
                    <h2 className="text-lg font-bold">Order Review</h2>
                    <div className="mt-4 space-y-3">
                      {items.map((item) => (
                        <div key={`${item.product_id}-${item.color}-${item.size}`} className="flex gap-3 border-b border-gray-100 pb-3 last:border-0">
                          <img src={item.image} alt={item.name} className="h-16 w-16 rounded-xl object-cover" loading="lazy" />
                          <div className="flex-1">
                            <p className="text-sm font-semibold">{item.name}</p>
                            {(item.color || item.size) && <p className="text-xs text-gray-500">{[item.color, item.size].filter(Boolean).join(' / ')}</p>}
                            <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-sm font-bold">{formatPKR(item.price * item.quantity)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="card p-6">
                    <h3 className="text-sm font-bold">Delivery Information</h3>
                    <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                      <div><p className="text-gray-500">Name</p><p className="font-medium">{info.name}</p></div>
                      <div><p className="text-gray-500">Phone</p><p className="font-medium">{info.phone}</p></div>
                      <div><p className="text-gray-500">Email</p><p className="font-medium">{info.email}</p></div>
                      <div><p className="text-gray-500">Address</p><p className="font-medium">{address.address}, {address.city}, {address.province}</p></div>
                      <div><p className="text-gray-500">Payment</p><p className="font-medium capitalize">{paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod}</p></div>
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && completedOrder && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="card p-8 text-center">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }} className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success-100">
                    <CheckCircle2 className="h-12 w-12 text-success-600" />
                  </motion.div>
                  <h2 className="mt-4 text-2xl font-bold">Order Placed Successfully!</h2>
                  <p className="mt-2 text-sm text-gray-500">Your order number is</p>
                  <p className="mt-1 text-xl font-bold text-brand-600">{completedOrder.orderNumber}</p>
                  {completedOrder.needsReceipt ? (
                    <div className="mt-4 rounded-xl bg-warning-50 p-4 text-left">
                      <p className="text-sm font-semibold text-warning-700">Payment Verification Pending</p>
                      <p className="mt-1 text-xs text-warning-600">Your order will be confirmed once we verify your payment receipt. This usually takes 1-2 hours during business hours.</p>
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-gray-600">We'll process your order right away. Pay with cash when your order is delivered.</p>
                  )}
                  <div className="mt-6 flex justify-center gap-3">
                    <Link to="/account" className="btn-primary">View My Orders</Link>
                    <Link to="/shop" className="btn-secondary">Continue Shopping</Link>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>

          {step < 4 && (
            <div className="mt-6 flex justify-between">
              {step > 0 ? <button onClick={() => setStep(step - 1)} className="btn-secondary">Back</button> : <div />}
              {step < 3 ? (
                <button onClick={() => setStep(step + 1)} disabled={!canProceed()} className="btn-primary">Continue <ChevronRight className="h-4 w-4" /></button>
              ) : (
                <button onClick={handlePlaceOrder} disabled={processing} className="btn-primary">{processing ? 'Placing Order...' : 'Place Order'}</button>
              )}
            </div>
          )}
        </div>

        {/* Summary */}
        {step < 4 && (
          <div className="lg:col-span-1">
            <div className="card sticky top-24 p-6">
              <h2 className="text-base font-bold">Order Summary</h2>
              <div className="mt-4 space-y-2 max-h-48 overflow-y-auto">
                {items.map((item) => (
                  <div key={`${item.product_id}-${item.color}-${item.size}`} className="flex gap-2 text-xs">
                    <img src={item.image} alt="" className="h-10 w-10 rounded-lg object-cover" loading="lazy" />
                    <div className="flex-1"><p className="font-medium line-clamp-1">{item.name}</p><p className="text-gray-500">x{item.quantity}</p></div>
                    <p className="font-semibold">{formatPKR(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm">
                <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span className="font-semibold">{formatPKR(subtotal)}</span></div>
                {passedDiscount > 0 && <div className="flex justify-between"><span className="text-gray-600">Discount</span><span className="font-semibold text-success-600">-{formatPKR(passedDiscount)}</span></div>}
                <div className="flex justify-between"><span className="text-gray-600">Shipping</span><span className="font-semibold">{shippingCost === 0 ? 'FREE' : formatPKR(shippingCost)}</span></div>
              </div>
              <div className="mt-4 flex justify-between border-t border-gray-100 pt-4">
                <span className="font-bold">Total</span>
                <span className="text-xl font-bold text-brand-600">{formatPKR(total)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function PaymentIcon({ method }: { method: PaymentMethod }) {
  const icons: Record<PaymentMethod, React.ReactNode> = {
    cod: <Banknote className="h-5 w-5 text-success-600" />,
    bank_transfer: <CreditCard className="h-5 w-5 text-brand-600" />,
    easypaisa: <Wallet className="h-5 w-5 text-success-500" />,
    jazzcash: <Smartphone className="h-5 w-5 text-error-500" />,
  }
  return <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-50">{icons[method]}</div>
}
