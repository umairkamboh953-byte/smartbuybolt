import { useEffect, useState } from 'react'
import { Search, UserCircle } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatDate, classNames } from '../../lib/utils'
import EmptyState from '../../components/EmptyState'
import { Users } from 'lucide-react'

interface CustomerRow {
  id: string
  user_id: string
  full_name: string | null
  phone: string | null
  is_disabled: boolean
  created_at: string
  order_count?: number
}

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    async function load() {
      const { data: profiles } = await supabase.from('user_profiles').select('*').order('created_at', { ascending: false })
      const { data: orders } = await supabase.from('orders').select('user_id')
      const orderCounts: Record<string, number> = {}
      ;(orders ?? []).forEach((o: { user_id: string | null }) => { if (o.user_id) orderCounts[o.user_id] = (orderCounts[o.user_id] || 0) + 1 })
      const rows = (profiles ?? []).map((p) => ({ ...p, order_count: p.user_id ? orderCounts[p.user_id] || 0 : 0 }))
      setCustomers(rows as CustomerRow[])
      setLoading(false)
    }
    load()
  }, [])

  const handleToggleDisable = async (customer: CustomerRow) => {
    await supabase.from('user_profiles').update({ is_disabled: !customer.is_disabled }).eq('id', customer.id)
    setCustomers(customers.map((c) => c.id === customer.id ? { ...c, is_disabled: !c.is_disabled } : c))
  }

  const filtered = customers.filter((c) => (c.full_name || '').toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search))

  return (
    <div>
      <h1 className="text-2xl font-bold">Customers</h1>
      <p className="mt-1 text-sm text-gray-500">{customers.length} total customers</p>

      <div className="mt-6 relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers..." className="input-field pl-10" />
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Users} title="No customers found" description="Customers will appear here after they sign up" />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-100 bg-gray-50">
                  <tr className="text-left text-xs text-gray-500">
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Phone</th>
                    <th className="px-4 py-3 font-medium">Orders</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id} className="border-b border-gray-50 last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">{(c.full_name || 'U').charAt(0)}</div>
                          <span className="font-semibold">{c.full_name || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{c.phone || 'N/A'}</td>
                      <td className="px-4 py-3 font-semibold">{c.order_count || 0}</td>
                      <td className="px-4 py-3 text-gray-500">{formatDate(c.created_at)}</td>
                      <td className="px-4 py-3">
                        <span className={classNames('badge', c.is_disabled ? 'bg-error-100 text-error-700' : 'bg-success-100 text-success-700')}>{c.is_disabled ? 'Disabled' : 'Active'}</span>
                      </td>
                      <td className="px-4 py-3"><button onClick={() => handleToggleDisable(c)} className="text-xs font-semibold text-brand-600 hover:underline">{c.is_disabled ? 'Enable' : 'Disable'}</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
