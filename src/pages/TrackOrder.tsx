import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Package, Truck, Home, CheckCircle2, Clock } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatPKR, formatDate, classNames } from '../lib/utils'
import type { Order, OrderStatus } from '../types'
import EmptyState from '../components/EmptyState'
import { PackageSearch } from 'lucide-react'

const statusSteps: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered']
const statusLabels: Record<string, string> = {
  pending: 'Order Placed', confirmed: 'Confirmed', processing: 'Processing', shipped: 'Shipped', out_for_delivery: 'Out for Delivery', delivered: 'Delivered',
  payment_verification_pending: 'Payment Verification', cancelled: 'Cancelled', refunded: 'Refunded',
}

export default function TrackOrder() {
  const [orderNumber, setOrderNumber] = useState('')
  const [order, setOrder] = useState<Order | null>(null)
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderNumber.trim()) return
    setLoading(true)
    setSearched(true)
    const { data } = await supabase.from('orders').select('*').eq('order_number', orderNumber.trim().toUpperCase()).maybeSingle()
    setOrder((data as Order) || null)
    setLoading(false)
  }

  const currentStep = order ? statusSteps.indexOf(order.status) : -1

  return (
    <div className="container-app py-8">
      <h1 className="text-2xl font-bold sm:text-3xl">Track Your Order</h1>
      <p className="mt-1 text-sm text-gray-500">Enter your order number to see the status</p>

      <form onSubmit={handleSearch} className="mt-6 flex gap-2 max-w-lg">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="e.g. SB-XXXXX-XXXX" className="input-field pl-10" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Searching...' : 'Track'}</button>
      </form>

      {searched && !loading && !order && (
        <div className="mt-8"><EmptyState icon={PackageSearch} title="Order not found" description="Check your order number and try again" /></div>
      )}

      {order && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">{order.order_number}</p>
                <p className="text-xs text-gray-500">Placed on {formatDate(order.created_at)}</p>
              </div>
              <span className="badge bg-brand-100 text-brand-700">{statusLabels[order.status]}</span>
            </div>

            {order.status !== 'cancelled' && order.status !== 'refunded' && order.status !== 'payment_verification_pending' && (
              <div className="mt-8">
                <div className="flex justify-between">
                  {statusSteps.map((step, i) => (
                    <div key={step} className="flex flex-1 flex-col items-center">
                      <div className={classNames('flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all', i <= currentStep ? 'border-brand-600 bg-brand-600 text-white' : 'border-gray-200 bg-white text-gray-400')}>
                        {i <= currentStep ? <CheckCircle2 className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                      </div>
                      <p className={classNames('mt-2 text-center text-xs', i <= currentStep ? 'font-semibold text-brand-600' : 'text-gray-400')}>{statusLabels[step]}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 border-t border-gray-100 pt-4">
              <h3 className="text-sm font-bold">Items</h3>
              <div className="mt-3 space-y-2">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <img src={item.image} alt="" className="h-12 w-12 rounded-lg object-cover" loading="lazy" />
                    <div className="flex-1"><p className="text-sm font-medium">{item.name}</p><p className="text-xs text-gray-500">Qty: {item.quantity}</p></div>
                    <p className="text-sm font-semibold">{formatPKR(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-between border-t border-gray-100 pt-3">
                <span className="font-bold">Total</span>
                <span className="font-bold text-brand-600">{formatPKR(order.total)}</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
