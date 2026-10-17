import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit, Trash2, X, Ticket } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatDate, classNames } from '../../lib/utils'
import type { Coupon } from '../../types'
import EmptyState from '../../components/EmptyState'

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Coupon | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false })
    setCoupons((data ?? []) as Coupon[])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this coupon?')) return
    await supabase.from('coupons').delete().eq('id', id)
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Coupons & Discounts</h1><p className="mt-1 text-sm text-gray-500">{coupons.length} coupons</p></div>
        <button onClick={() => { setEditing(null); setShowForm(true) }} className="btn-primary"><Plus className="h-4 w-4" /> Add Coupon</button>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
        ) : coupons.length === 0 ? (
          <EmptyState icon={Ticket} title="No coupons" description="Create your first coupon code" action={<button onClick={() => { setEditing(null); setShowForm(true) }} className="btn-primary"><Plus className="h-4 w-4" /> Add Coupon</button>} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {coupons.map((c) => (
              <div key={c.id} className="card p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ticket className="h-5 w-5 text-brand-600" />
                    <span className="text-lg font-bold">{c.code}</span>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setEditing(c); setShowForm(true) }} className="p-1 text-gray-500 hover:text-brand-600"><Edit className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(c.id)} className="p-1 text-gray-500 hover:text-error-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <p className="mt-2 text-sm text-gray-600">{c.description}</p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-brand-600">{c.discount_type === 'percentage' ? `${c.discount_value}%` : `Rs. ${c.discount_value}`}</span>
                  <span className="text-xs text-gray-500">off</span>
                </div>
                <div className="mt-3 space-y-1 text-xs text-gray-500">
                  <p>Min order: Rs. {c.min_order_amount}</p>
                  <p>Used: {c.used_count}{c.max_uses ? ` / ${c.max_uses}` : ''}</p>
                  {c.expires_at && <p>Expires: {formatDate(c.expires_at)}</p>}
                </div>
                <div className="mt-3"><span className={classNames('badge', c.is_active ? 'bg-success-100 text-success-700' : 'bg-gray-100 text-gray-500')}>{c.is_active ? 'Active' : 'Inactive'}</span></div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && <CouponForm coupon={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load() }} />}
      </AnimatePresence>
    </div>
  )
}

function CouponForm({ coupon, onClose, onSaved }: { coupon: Coupon | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    code: coupon?.code || '',
    description: coupon?.description || '',
    discount_type: coupon?.discount_type || 'percentage',
    discount_value: coupon?.discount_value?.toString() || '10',
    min_order_amount: coupon?.min_order_amount?.toString() || '0',
    max_uses: coupon?.max_uses?.toString() || '',
    expires_at: coupon?.expires_at ? new Date(coupon.expires_at).toISOString().slice(0, 10) : '',
    is_active: coupon?.is_active ?? true,
  })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    const data = {
      code: form.code.toUpperCase(),
      description: form.description,
      discount_type: form.discount_type,
      discount_value: Number(form.discount_value) || 0,
      min_order_amount: Number(form.min_order_amount) || 0,
      max_uses: form.max_uses ? Number(form.max_uses) : null,
      expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
      is_active: form.is_active,
    }
    if (coupon) { await supabase.from('coupons').update(data).eq('id', coupon.id) }
    else { await supabase.from('coupons').insert(data) }
    setSaving(false)
    onSaved()
  }

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose} />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="fixed inset-0 z-50 overflow-y-auto bg-gray-50 p-4 sm:p-8">
        <div className="mx-auto max-w-lg">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{coupon ? 'Edit Coupon' : 'Add Coupon'}</h2>
              <button onClick={onClose} className="p-2 text-gray-500"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-6 space-y-4">
              <div><label className="text-sm font-medium text-gray-700">Coupon Code</label><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input-field mt-1 uppercase" placeholder="WELCOME10" /></div>
              <div><label className="text-sm font-medium text-gray-700">Description</label><input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field mt-1" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium text-gray-700">Discount Type</label>
                  <select value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value as 'percentage' | 'fixed' })} className="input-field mt-1">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (Rs.)</option>
                  </select>
                </div>
                <div><label className="text-sm font-medium text-gray-700">Discount Value</label><input type="number" value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} className="input-field mt-1" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium text-gray-700">Min Order Amount</label><input type="number" value={form.min_order_amount} onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })} className="input-field mt-1" /></div>
                <div><label className="text-sm font-medium text-gray-700">Max Uses (empty=unlimited)</label><input type="number" value={form.max_uses} onChange={(e) => setForm({ ...form, max_uses: e.target.value })} className="input-field mt-1" /></div>
              </div>
              <div><label className="text-sm font-medium text-gray-700">Expiry Date (empty=never)</label><input type="date" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} className="input-field mt-1" /></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="h-4 w-4 rounded text-brand-600" /> Active</label>
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button onClick={handleSave} disabled={saving || !form.code} className="btn-primary">{saving ? 'Saving...' : 'Save Coupon'}</button>
                <button onClick={onClose} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  )
}
