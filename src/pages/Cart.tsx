import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Minus, Trash2, Heart, ShoppingBag, ArrowRight, Tag, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useCart } from '../stores/CartContext'
import { useWishlist } from '../stores/WishlistContext'
import { useAuth } from '../stores/AuthContext'
import { supabase } from '../lib/supabase'
import { formatPKR } from '../lib/utils'
import EmptyState from '../components/EmptyState'
import type { Product, Coupon } from '../types'

export default function Cart() {
  const { items, updateQuantity, removeItem, subtotal, clearCart } = useCart()
  const { toggleWishlist } = useWishlist()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null)
  const [couponError, setCouponError] = useState('')
  const [storeSettings, setStoreSettings] = useState({ free_shipping_threshold: 5000, default_shipping_cost: 250 })

  useEffect(() => {
    supabase.from('store_settings').select('free_shipping_threshold, default_shipping_cost').limit(1).maybeSingle().then(({ data }) => {
      if (data) setStoreSettings(data)
    })
  }, [])

  const discount = appliedCoupon
    ? appliedCoupon.discount_type === 'percentage'
      ? Math.round((subtotal * appliedCoupon.discount_value) / 100)
      : Math.min(appliedCoupon.discount_value, subtotal)
    : 0

  const shippingCost = subtotal >= storeSettings.free_shipping_threshold ? 0 : storeSettings.default_shipping_cost
  const total = subtotal - discount + shippingCost

  const applyCoupon = async () => {
    if (!couponCode.trim()) return
    setCouponError('')
    const { data } = await supabase.from('coupons').select('*').eq('code', couponCode.toUpperCase()).eq('is_active', true).maybeSingle()
    if (!data) {
      setCouponError('Invalid coupon code')
      setAppliedCoupon(null)
      return
    }
    const coupon = data as Coupon
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      setCouponError('This coupon has expired')
      return
    }
    if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
      setCouponError('This coupon has reached its usage limit')
      return
    }
    if (subtotal < coupon.min_order_amount) {
      setCouponError(`Minimum order of ${formatPKR(coupon.min_order_amount)} required`)
      return
    }
    setAppliedCoupon(coupon)
  }

  const moveToWishlist = async (item: typeof items[0]) => {
    const { data } = await supabase.from('products').select('*').eq('id', item.product_id).maybeSingle()
    if (data) {
      toggleWishlist(data as Product)
      removeItem(item.product_id, item.color, item.size)
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-app py-16">
        <EmptyState icon={ShoppingBag} title="Your cart is empty" description="Looks like you haven't added anything yet" action={<Link to="/shop" className="btn-primary">Start Shopping</Link>} />
      </div>
    )
  }

  return (
    <div className="container-app py-8">
      <h1 className="text-2xl font-bold sm:text-3xl">Shopping Cart</h1>
      <p className="mt-1 text-sm text-gray-500">{items.length} item(s) in your cart</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={`${item.product_id}-${item.color}-${item.size}`}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="card p-4 flex gap-4"
              >
                <Link to={`/product/${item.slug}`} className="shrink-0">
                  <img src={item.image} alt={item.name} className="h-24 w-24 rounded-xl object-cover" loading="lazy" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between">
                    <Link to={`/product/${item.slug}`} className="text-sm font-semibold text-gray-900 hover:text-brand-600 line-clamp-1">{item.name}</Link>
                    <button onClick={() => removeItem(item.product_id, item.color, item.size)} className="p-1 text-gray-400 hover:text-error-500"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  {(item.color || item.size) && <p className="mt-1 text-xs text-gray-500">{[item.color, item.size].filter(Boolean).join(' / ')}</p>}
                  <p className="mt-1 text-sm font-bold text-brand-600">{formatPKR(item.price)}</p>
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center gap-1 rounded-full border border-gray-200">
                      <button onClick={() => updateQuantity(item.product_id, item.quantity - 1, item.color, item.size)} className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product_id, item.quantity + 1, item.color, item.size)} disabled={item.quantity >= item.max_stock} className="flex h-8 w-8 items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 disabled:opacity-30"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={() => moveToWishlist(item)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-accent-500"><Heart className="h-3.5 w-3.5" /> Wishlist</button>
                      <span className="text-sm font-bold">{formatPKR(item.price * item.quantity)}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <div className="flex justify-between pt-2">
            <button onClick={clearCart} className="text-sm text-gray-500 hover:text-error-500">Clear Cart</button>
            <Link to="/shop" className="text-sm font-semibold text-brand-600 hover:text-brand-700">Continue Shopping</Link>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card sticky top-24 p-6">
            <h2 className="text-lg font-bold">Order Summary</h2>

            {/* Coupon */}
            <div className="mt-4">
              {appliedCoupon ? (
                <div className="flex items-center justify-between rounded-xl bg-success-50 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-success-600" />
                    <span className="text-sm font-semibold text-success-700">{appliedCoupon.code}</span>
                  </div>
                  <button onClick={() => { setAppliedCoupon(null); setCouponCode('') }} className="text-success-600"><X className="h-4 w-4" /></button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input type="text" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="Coupon code" className="input-field text-sm" />
                  <button onClick={applyCoupon} className="btn-secondary whitespace-nowrap">Apply</button>
                </div>
              )}
              {couponError && <p className="mt-1.5 text-xs text-error-500">{couponError}</p>}
            </div>

            <div className="mt-4 space-y-2 border-t border-gray-100 pt-4">
              <div className="flex justify-between text-sm"><span className="text-gray-600">Subtotal</span><span className="font-semibold">{formatPKR(subtotal)}</span></div>
              {discount > 0 && <div className="flex justify-between text-sm"><span className="text-gray-600">Discount</span><span className="font-semibold text-success-600">-{formatPKR(discount)}</span></div>}
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="font-semibold">{shippingCost === 0 ? 'FREE' : formatPKR(shippingCost)}</span>
              </div>
              {shippingCost > 0 && (
                <p className="text-xs text-gray-500">Add {formatPKR(storeSettings.free_shipping_threshold - subtotal)} more for free shipping</p>
              )}
            </div>

            <div className="mt-4 flex justify-between border-t border-gray-100 pt-4">
              <span className="text-base font-bold">Total</span>
              <span className="text-xl font-bold text-brand-600">{formatPKR(total)}</span>
            </div>

            <button onClick={() => navigate('/checkout', { state: { couponCode: appliedCoupon?.code, discount } })} className="btn-primary mt-6 w-full">
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </button>

            {!user && <p className="mt-3 text-center text-xs text-gray-500"><Link to="/login" className="font-semibold text-brand-600">Sign in</Link> for faster checkout</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
