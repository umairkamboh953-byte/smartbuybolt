import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit, Trash2, X, Upload } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { slugify } from '../../lib/utils'
import type { Category } from '../../types'
import EmptyState from '../../components/EmptyState'
import { FolderTree } from 'lucide-react'

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('categories').select('*').order('display_order')
    setCategories((data ?? []) as Category[])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this category? Products will remain but lose their category link.')) return
    await supabase.from('categories').delete().eq('id', id)
    load()
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Categories</h1><p className="mt-1 text-sm text-gray-500">{categories.length} categories</p></div>
        <button onClick={() => { setEditing(null); setShowForm(true) }} className="btn-primary"><Plus className="h-4 w-4" /> Add Category</button>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-40 rounded-2xl" />)}</div>
        ) : categories.length === 0 ? (
          <EmptyState icon={FolderTree} title="No categories" description="Add your first category" action={<button onClick={() => { setEditing(null); setShowForm(true) }} className="btn-primary"><Plus className="h-4 w-4" /> Add Category</button>} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => (
              <div key={c.id} className="card overflow-hidden">
                {c.image_url && <img src={c.image_url} alt={c.name} className="h-32 w-full object-cover" loading="lazy" />}
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{c.name}</h3>
                    <div className="flex gap-1">
                      <button onClick={() => { setEditing(c); setShowForm(true) }} className="p-1 text-gray-500 hover:text-brand-600"><Edit className="h-4 w-4" /></button>
                      <button onClick={() => handleDelete(c.id)} className="p-1 text-gray-500 hover:text-error-600"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-gray-500 line-clamp-2">{c.description}</p>
                  <div className="mt-2 flex gap-2">
                    <span className={`badge ${c.is_active ? 'bg-success-100 text-success-700' : 'bg-gray-100 text-gray-500'}`}>{c.is_active ? 'Active' : 'Inactive'}</span>
                    <span className="badge bg-gray-100 text-gray-500">Order: {c.display_order}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && <CategoryForm category={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); load() }} />}
      </AnimatePresence>
    </div>
  )
}

function CategoryForm({ category, onClose, onSaved }: { category: Category | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ name: category?.name || '', description: category?.description || '', image_url: category?.image_url || '', is_active: category?.is_active ?? true, display_order: category?.display_order?.toString() || '0' })
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleUpload = async (file: File | null) => {
    if (!file) return
    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `categories/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage.from('product-images').upload(path, file)
    if (!error) {
      const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(path)
      setForm({ ...form, image_url: publicUrl })
    }
    setUploading(false)
  }

  const handleSave = async () => {
    setSaving(true)
    const data = { name: form.name, slug: slugify(form.name), description: form.description, image_url: form.image_url, is_active: form.is_active, display_order: Number(form.display_order) || 0 }
    if (category) { await supabase.from('categories').update(data).eq('id', category.id) }
    else { await supabase.from('categories').insert(data) }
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
              <h2 className="text-lg font-bold">{category ? 'Edit Category' : 'Add Category'}</h2>
              <button onClick={onClose} className="p-2 text-gray-500"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-6 space-y-4">
              <div><label className="text-sm font-medium text-gray-700">Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field mt-1" /></div>
              <div><label className="text-sm font-medium text-gray-700">Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="input-field mt-1" /></div>
              <div><label className="text-sm font-medium text-gray-700">Display Order</label><input type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: e.target.value })} className="input-field mt-1" /></div>
              <div>
                <label className="text-sm font-medium text-gray-700">Category Image</label>
                {form.image_url && <img src={form.image_url} alt="" className="mt-2 h-32 w-full rounded-xl object-cover" />}
                <div className="mt-2 flex gap-2">
                  <label className="flex-1 cursor-pointer flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 p-3 hover:border-brand-500 text-sm text-gray-600">
                    {uploading ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-brand-600" /> : <><Upload className="h-4 w-4" /> Upload Image</>}
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUpload(e.target.files?.[0] || null)} />
                  </label>
                  <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="Or paste URL" className="input-field text-xs flex-1" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="h-4 w-4 rounded text-brand-600" /> Active</label>
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button onClick={handleSave} disabled={saving || !form.name} className="btn-primary">{saving ? 'Saving...' : 'Save'}</button>
                <button onClick={onClose} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  )
}
