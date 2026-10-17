import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Eye, CheckCircle2, FileText } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatPKR, formatDateTime, classNames } from '../../lib/utils'
import type { Order, OrderStatus, PaymentReceipt } from '../../types'
import EmptyState from '../../components/EmptyState'
import { ShoppingCart } from 'lucide-react'

const statusOptions: OrderStatus[] = ['pending', 'payment_verification_pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'refunded']
const statusLabels: Record<OrderStatus, string> = {
  pending: 'Pending', payment_verification_pending: 'Payment Verification Pending', confirmed: 'Confirmed', processing: 'Processing',
  shipped: 'Shipped', out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled', refunded: 'Refunded',
}
const statusColors: Record<OrderStatus, string> = {
  pending: 'bg-warning-100 text-warning-700', payment_verification_pending: 'bg-accent-100 text-accent-700',
  confirmed: 'bg-brand-100 text-brand-700', processing: 'bg-brand-100 text-brand-700',
  shipped: 'bg-brand-100 text-brand-700', out_for_delivery: 'bg-brand-100 text-brand-700',
  delivered: 'bg-success-100 text-success-700', cancelled: 'bg-error-100 text-error-700', refunded: 'bg-gray-100 text-gray-700',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [receipts, setReceipts] = useState<PaymentReceipt[]>([])

  const loadOrders = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
    setOrders((data ?? []) as Order[])
    setLoading(false)
  }, [])

  useEffect(() => { loadOrders() }, [loadOrders])

  const filtered = orders.filter((o) => {
    const matchSearch = o.order_number.toLowerCase().includes(search.toLowerCase()) || o.customer_name.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || o.status === statusFilter
    return matchSearch && matchStatus
  })

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    await supabase.from('orders').update({ status }).eq('id', orderId)
    if (selectedOrder?.id === orderId) setSelectedOrder({ ...selectedOrder, status })
    loadOrders()
  }

  const handleVerifyReceipt = async (receiptId: string, orderId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('payment_receipts').update({ is_verified: true, verified_by: user?.id, verified_at: new Date().toISOString() }).eq('id', receiptId)
    await supabase.from('orders').update({ status: 'confirmed' }).eq('id', orderId)
    if (selectedOrder?.id === orderId) setSelectedOrder({ ...selectedOrder, status: 'confirmed' })
    setReceipts(receipts.map((r) => r.id === receiptId ? { ...r, is_verified: true } : r))
    loadOrders()
  }

  const openOrderDetails = async (order: Order) => {
    setSelectedOrder(order)
    const { data } = await supabase.from('payment_receipts').select('*').eq('order_id', order.id)
    setReceipts((data ?? []) as PaymentReceipt[])
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Orders</h1>
      <p className="mt-1 text-sm text-gray-500">{orders.length} total orders</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by order # or customer..." className="input-field pl-10" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field max-w-48">
          <option value="all">All Statuses</option>
          {statusOptions.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
        </select>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={ShoppingCart} title="No orders found" description="Orders will appear here when customers place them" />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-100 bg-gray-50">
                  <tr className="text-left text-xs text-gray-500">
                    <th className="px-4 py-3 font-medium">Order #</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Payment</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((o) => (
                    <tr key={o.id} className="border-b border-gray-50 last:border-0">
                      <td className="px-4 py-3 font-semibold">{o.order_number}</td>
                      <td className="px-4 py-3"><p className="font-medium">{o.customer_name}</p><p className="text-xs text-gray-500">{o.customer_phone}</p></td>
                      <td className="px-4 py-3 text-gray-500">{formatDateTime(o.created_at)}</td>
                      <td className="px-4 py-3 font-semibold">{formatPKR(o.total)}</td>
                      <td className="px-4 py-3 capitalize">{o.payment_method === 'cod' ? 'COD' : o.payment_method}</td>
                      <td className="px-4 py-3">
                        <select value={o.status} onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)} className={classNames('rounded-full border-0 px-3 py-1 text-xs font-semibold', statusColors[o.status])}>
                          {statusOptions.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3"><button onClick={() => openOrderDetails(o)} className="p-1.5 text-gray-500 hover:text-brand-600"><Eye className="h-4 w-4" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedOrder && (
          <>
            <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setSelectedOrder(null)} />
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="fixed inset-0 z-50 overflow-y-auto bg-gray-50 p-4 sm:p-8">
              <div className="mx-auto max-w-2xl">
                <div className="card p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-bold">{selectedOrder.order_number}</h2>
                      <p className="text-sm text-gray-500">{formatDateTime(selectedOrder.created_at)}</p>
                    </div>
                    <button onClick={() => setSelectedOrder(null)} className="p-2 text-gray-500"><X className="h-5 w-5" /></button>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                    <div><p className="text-gray-500">Customer</p><p className="font-semibold">{selectedOrder.customer_name}</p></div>
                    <div><p className="text-gray-500">Phone</p><p className="font-semibold">{selectedOrder.customer_phone}</p></div>
                    <div><p className="text-gray-500">Email</p><p className="font-semibold">{selectedOrder.customer_email}</p></div>
                    <div><p className="text-gray-500">Payment</p><p className="font-semibold capitalize">{selectedOrder.payment_method === 'cod' ? 'Cash on Delivery' : selectedOrder.payment_method}</p></div>
                  </div>

                  <div className="mt-4 rounded-xl bg-gray-50 p-4 text-sm">
                    <p className="font-semibold">Delivery Address</p>
                    <p className="mt-1 text-gray-600">{selectedOrder.delivery_address.address}, {selectedOrder.delivery_address.city}, {selectedOrder.delivery_address.province} {selectedOrder.delivery_address.postal_code}</p>
                  </div>

                  <div className="mt-4">
                    <p className="font-semibold text-sm">Items</p>
                    <div className="mt-2 space-y-2">
                      {selectedOrder.items.map((item, i) => (
                        <div key={i} className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">
                          <img src={item.image} alt="" className="h-12 w-12 rounded-lg object-cover" loading="lazy" />
                          <div className="flex-1"><p className="text-sm font-medium">{item.name}</p><p className="text-xs text-gray-500">Qty: {item.quantity} {[item.color, item.size].filter(Boolean).join(' / ')}</p></div>
                          <p className="text-sm font-semibold">{formatPKR(item.price * item.quantity)}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 space-y-1 border-t border-gray-100 pt-4 text-sm">
                    <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>{formatPKR(selectedOrder.subtotal)}</span></div>
                    <div className="flex justify-between"><span className="text-gray-600">Shipping</span><span>{formatPKR(selectedOrder.shipping_cost)}</span></div>
                    {selectedOrder.discount > 0 && <div className="flex justify-between"><span className="text-gray-600">Discount</span><span className="text-success-600">-{formatPKR(selectedOrder.discount)}</span></div>}
                    <div className="flex justify-between font-bold text-base"><span>Total</span><span className="text-brand-600">{formatPKR(selectedOrder.total)}</span></div>
                  </div>

                  {/* Payment receipts */}
                  {receipts.length > 0 && (
                    <div className="mt-4">
                      <p className="font-semibold text-sm flex items-center gap-2"><FileText className="h-4 w-4" /> Payment Receipts</p>
                      <div className="mt-2 space-y-2">
                        {receipts.map((r) => (
                          <div key={r.id} className="flex items-center gap-3 rounded-xl border border-gray-100 p-3">
                            <a href={r.file_url} target="_blank" rel="noopener noreferrer" className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100 text-xs text-brand-600 font-semibold">View</a>
                            <div className="flex-1"><p className="text-sm font-medium">{r.file_name || 'Receipt'}</p><p className="text-xs text-gray-500">{formatDateTime(r.created_at)}</p></div>
                            {r.is_verified ? (
                              <span className="badge bg-success-100 text-success-700"><CheckCircle2 className="h-3 w-3" /> Verified</span>
                            ) : (
                              <button onClick={() => handleVerifyReceipt(r.id, selectedOrder.id)} className="btn-primary text-xs px-3 py-1.5">Verify</button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
