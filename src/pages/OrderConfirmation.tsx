import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, Package, Truck, Home } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { formatPKR, formatDate } from '../lib/utils'
import type { Order } from '../types'

export default function OrderConfirmation() {
  const { orderNumber } = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('orders').select('*').eq('order_number', orderNumber).maybeSingle().then(({ data }) => {
      setOrder((data as Order) || null)
      setLoading(false)
    })
  }, [orderNumber])

  if (loading) return <div className="container-app py-16"><div className="skeleton h-64 rounded-3xl" /></div>

  return (
    <div className="container-app py-8">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="card p-8 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }} className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success-100">
          <CheckCircle2 className="h-12 w-12 text-success-600" />
        </motion.div>
        <h1 className="mt-4 text-2xl font-bold">Order Confirmed!</h1>
        <p className="mt-2 text-sm text-gray-500">Your order number is</p>
        <p className="mt-1 text-xl font-bold text-brand-600">{orderNumber}</p>
        {order && (
          <>
            {order.status === 'payment_verification_pending' ? (
              <div className="mt-4 rounded-xl bg-warning-50 p-4 text-left">
                <p className="text-sm font-semibold text-warning-700">Payment Verification Pending</p>
                <p className="mt-1 text-xs text-warning-600">We'll confirm your order once your payment is verified (usually within 1-2 hours).</p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-gray-600">We'll start processing your order right away. Pay with cash when delivered.</p>
            )}

            <div className="mt-6 rounded-xl bg-gray-50 p-4 text-left">
              <h2 className="text-sm font-bold">Order Details</h2>
              <div className="mt-3 space-y-2">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.name} x{item.quantity}</span>
                    <span className="font-semibold">{formatPKR(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 border-t border-gray-200 pt-3 flex justify-between">
                <span className="font-bold">Total</span>
                <span className="font-bold text-brand-600">{formatPKR(order.total)}</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1"><Package className="h-4 w-4" /> Processing</span>
              <span className="flex items-center gap-1"><Truck className="h-4 w-4" /> Shipping</span>
              <span className="flex items-center gap-1"><Home className="h-4 w-4" /> Delivered</span>
            </div>
          </>
        )}
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/account" className="btn-primary">View My Orders</Link>
          <Link to="/shop" className="btn-secondary">Continue Shopping</Link>
        </div>
      </motion.div>
    </div>
  )
}
