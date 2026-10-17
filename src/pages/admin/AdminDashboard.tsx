import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { DollarSign, ShoppingCart, Users, Package, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatPKR, formatNumber, formatDate, classNames } from '../../lib/utils'
import type { Order, Product, OrderStatus } from '../../types'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalSales: 0, todaySales: 0, totalOrders: 0, pendingOrders: 0, confirmedOrders: 0,
    deliveredOrders: 0, cancelledOrders: 0, totalCustomers: 0, lowStockProducts: 0,
  })
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [recentCustomers, setRecentCustomers] = useState<{ id: string; full_name: string | null; created_at: string }[]>([])
  const [salesData, setSalesData] = useState<{ day: string; amount: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      const [ordersRes, productsRes, profilesRes] = await Promise.all([
        supabase.from('orders').select('*'),
        supabase.from('products').select('*'),
        supabase.from('user_profiles').select('id, full_name, created_at').order('created_at', { ascending: false }).limit(5),
      ])

      const orders = (ordersRes.data ?? []) as Order[]
      const products = (productsRes.data ?? []) as Product[]
      const today = new Date().toDateString()

      const totalSales = orders.filter(o => o.status !== 'cancelled' && o.status !== 'refunded').reduce((s, o) => s + Number(o.total), 0)
      const todaySales = orders.filter(o => new Date(o.created_at).toDateString() === today && o.status !== 'cancelled').reduce((s, o) => s + Number(o.total), 0)

      setStats({
        totalSales, todaySales,
        totalOrders: orders.length,
        pendingOrders: orders.filter(o => o.status === 'pending' || o.status === 'payment_verification_pending').length,
        confirmedOrders: orders.filter(o => o.status === 'confirmed' || o.status === 'processing' || o.status === 'shipped' || o.status === 'out_for_delivery').length,
        deliveredOrders: orders.filter(o => o.status === 'delivered').length,
        cancelledOrders: orders.filter(o => o.status === 'cancelled').length,
        totalCustomers: (profilesRes.data ?? []).length,
        lowStockProducts: products.filter(p => p.stock <= p.low_stock_threshold).length,
      })

      setRecentOrders(orders.slice(0, 5))
      setRecentCustomers((profilesRes.data ?? []) as typeof recentCustomers)

      // Build 7-day sales chart
      const last7Days: { day: string; amount: number }[] = []
      for (let i = 6; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        const dayStr = d.toLocaleDateString('en', { weekday: 'short' })
        const amount = orders.filter(o => new Date(o.created_at).toDateString() === d.toDateString() && o.status !== 'cancelled').reduce((s, o) => s + Number(o.total), 0)
        last7Days.push({ day: dayStr, amount })
      }
      setSalesData(last7Days)
      setLoading(false)
    }
    loadStats()
  }, [])

  const maxSale = Math.max(...salesData.map(d => d.amount), 1)

  const statCards = [
    { label: 'Total Sales', value: formatPKR(stats.totalSales), icon: DollarSign, color: 'bg-brand-50 text-brand-600' },
    { label: "Today's Sales", value: formatPKR(stats.todaySales), icon: TrendingUp, color: 'bg-success-50 text-success-600' },
    { label: 'Total Orders', value: formatNumber(stats.totalOrders), icon: ShoppingCart, color: 'bg-accent-50 text-accent-600' },
    { label: 'Pending Orders', value: formatNumber(stats.pendingOrders), icon: AlertTriangle, color: 'bg-warning-50 text-warning-600' },
    { label: 'Confirmed', value: formatNumber(stats.confirmedOrders), icon: Package, color: 'bg-brand-50 text-brand-600' },
    { label: 'Delivered', value: formatNumber(stats.deliveredOrders), icon: Package, color: 'bg-success-50 text-success-600' },
    { label: 'Cancelled', value: formatNumber(stats.cancelledOrders), icon: ShoppingCart, color: 'bg-error-50 text-error-600' },
    { label: 'Customers', value: formatNumber(stats.totalCustomers), icon: Users, color: 'bg-accent-50 text-accent-600' },
  ]

  if (loading) return <div className="flex h-64 items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-brand-600" /></div>

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-sm text-gray-500">Welcome back to your admin panel</p>

      {/* Stat cards */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {statCards.map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card p-4">
            <div className={classNames('flex h-10 w-10 items-center justify-center rounded-xl', s.color)}><s.icon className="h-5 w-5" /></div>
            <p className="mt-3 text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-gray-500">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Low stock alert */}
      {stats.lowStockProducts > 0 && (
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-warning-50 p-4">
          <AlertTriangle className="h-5 w-5 text-warning-600" />
          <p className="text-sm text-warning-700"><span className="font-bold">{stats.lowStockProducts}</span> product(s) are running low on stock.</p>
          <Link to="/admin/products" className="ml-auto text-sm font-semibold text-warning-700 hover:underline">View Products</Link>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Sales Chart */}
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-base font-bold">Sales (Last 7 Days)</h2>
          <div className="mt-6 flex items-end justify-between gap-2 h-48">
            {salesData.map((d, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className="w-full flex-1 flex items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(d.amount / maxSale) * 100}%` }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="w-full rounded-t-lg bg-gradient-to-t from-brand-600 to-brand-400 min-h-[4px]"
                  />
                </div>
                <p className="text-xs text-gray-500">{d.day}</p>
                <p className="text-xs font-semibold">{formatPKR(d.amount)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent customers */}
        <div className="card p-6">
          <h2 className="text-base font-bold">Recent Customers</h2>
          <div className="mt-4 space-y-3">
            {recentCustomers.length === 0 ? (
              <p className="text-sm text-gray-500">No customers yet</p>
            ) : recentCustomers.map((c) => (
              <div key={c.id} className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">{(c.full_name || 'U').charAt(0)}</div>
                <div className="flex-1"><p className="text-sm font-medium">{c.full_name || 'Unknown'}</p><p className="text-xs text-gray-500">{formatDate(c.created_at)}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent orders */}
      <div className="mt-6 card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Recent Orders</h2>
          <Link to="/admin/orders" className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">View All <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs text-gray-500">
                <th className="pb-2 font-medium">Order #</th>
                <th className="pb-2 font-medium">Customer</th>
                <th className="pb-2 font-medium">Date</th>
                <th className="pb-2 font-medium">Total</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-gray-500">No orders yet</td></tr>
              ) : recentOrders.map((o) => (
                <tr key={o.id} className="border-b border-gray-50">
                  <td className="py-3 font-semibold">{o.order_number}</td>
                  <td className="py-3">{o.customer_name}</td>
                  <td className="py-3 text-gray-500">{formatDate(o.created_at)}</td>
                  <td className="py-3 font-semibold">{formatPKR(o.total)}</td>
                  <td className="py-3"><span className="badge bg-gray-100 text-gray-700 capitalize">{o.status.replace(/_/g, ' ')}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
