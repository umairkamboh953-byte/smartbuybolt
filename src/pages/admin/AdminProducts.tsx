import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Edit, Trash2, X, Search, Upload, Star } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { formatPKR, effectivePrice, classNames, slugify } from '../../lib/utils'
import type { Product, Category } from '../../types'
import EmptyState from '../../components/EmptyState'
import { Package } from 'lucide-react'

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false })
    setProducts((data ?? []) as Product[])
    setLoading(false)
  }, [])

  useEffect(() => {
    loadProducts()
    supabase.from('categories').select('*').order('display_order').then(({ data }) => setCategories((data ?? []) as Category[]))
  }, [loadProducts])

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    await supabase.from('products').delete().eq('id', id)
    loadProducts()
  }

  const handleToggle = async (p: Product) => {
    await supabase.from('products').update({ is_active: !p.is_active }).eq('id', p.id)
    loadProducts()
  }

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="mt-1 text-sm text-gray-500">{products.length} total products</p>
        </div>
        <button onClick={() => { setEditing(null); setShowForm(true) }} className="btn-primary"><Plus className="h-4 w-4" /> Add Product</button>
      </div>

      <div className="mt-6 relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className="input-field pl-10" />
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Package} title="No products found" description="Add your first product to get started" action={<button onClick={() => { setEditing(null); setShowForm(true) }} className="btn-primary"><Plus className="h-4 w-4" /> Add Product</button>} />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-gray-100 bg-gray-50">
                  <tr className="text-left text-xs text-gray-500">
                    <th className="px-4 py-3 font-medium">Product</th>
                    <th className="px-4 py-3 font-medium">Price</th>
                    <th className="px-4 py-3 font-medium">Stock</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id} className="border-b border-gray-50 last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.images[0]} alt="" className="h-12 w-12 rounded-lg object-cover" loading="lazy" />
                          <div>
                            <p className="font-semibold line-clamp-1">{p.name}</p>
                            <p className="text-xs text-gray-500">SKU: {p.sku || 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold">{formatPKR(effectivePrice(p.price, p.sale_price))}</p>
                        {p.sale_price && p.sale_price < p.price && <p className="text-xs text-gray-400 line-through">{formatPKR(p.price)}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={classNames('font-medium', p.stock <= p.low_stock_threshold ? 'text-warning-600' : 'text-gray-700')}>{p.stock}</span>
                        {p.stock <= p.low_stock_threshold && <span className="ml-1 text-xs text-warning-600">Low</span>}
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleToggle(p)} className={classNames('badge', p.is_active ? 'bg-success-100 text-success-700' : 'bg-gray-100 text-gray-500')}>
                          {p.is_active ? 'Active' : 'Inactive'}
                        </button>
                        <div className="mt-1 flex gap-1">
                          {p.is_featured && <span className="badge bg-brand-100 text-brand-700 text-2xs">Featured</span>}
                          {p.is_trending && <span className="badge bg-accent-100 text-accent-700 text-2xs">Trending</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => { setEditing(p); setShowForm(true) }} className="p-1.5 text-gray-500 hover:text-brand-600"><Edit className="h-4 w-4" /></button>
                          <button onClick={() => handleDelete(p.id)} className="p-1.5 text-gray-500 hover:text-error-600"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && <ProductForm product={editing} categories={categories} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); loadProducts() }} />}
      </AnimatePresence>
    </div>
  )
}

function ProductForm({ product, categories, onClose, onSaved }: { product: Product | null; categories: Category[]; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price?.toString() || '',
    sale_price: product?.sale_price?.toString() || '',
    sku: product?.sku || '',
    stock: product?.stock?.toString() || '0',
    low_stock_threshold: product?.low_stock_threshold?.toString() || '5',
    category_id: product?.category_id || '',
    colors: product?.colors?.join(', ') || '',
    sizes: product?.sizes?.join(', ') || '',
    is_featured: product?.is_featured || false,
    is_trending: product?.is_trending || false,
    is_active: product?.is_active ?? true,
  })
  const [images, setImages] = useState<string[]>(product?.images || [])
  const [imageUrl, setImageUrl] = useState('')
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>(Object.entries(product?.specifications || {}).map(([k, v]) => ({ key: k, value: v })))
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    const uploaded: string[] = []
    for (const file of Array.from(files)) {
      const ext = file.name.split('.').pop()
      const path = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
      const { error } = await supabase.storage.from('product-images').upload(path, file)
      if (!error) {
        const { data: { publicUrl } } = supabase.storage.from('product-images').getPublicUrl(path)
        uploaded.push(publicUrl)
      }
    }
    setImages([...images, ...uploaded])
    setUploading(false)
  }

  const handleSave = async () => {
    setSaving(true)
    const slug = slugify(form.name)
    const data = {
      name: form.name,
      slug,
      description: form.description,
      price: Number(form.price) || 0,
      sale_price: form.sale_price ? Number(form.sale_price) : null,
      sku: form.sku,
      stock: Number(form.stock) || 0,
      low_stock_threshold: Number(form.low_stock_threshold) || 5,
      category_id: form.category_id || null,
      colors: form.colors.split(',').map((s) => s.trim()).filter(Boolean),
      sizes: form.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      images,
      specifications: Object.fromEntries(specs.filter((s) => s.key).map((s) => [s.key, s.value])),
      is_featured: form.is_featured,
      is_trending: form.is_trending,
      is_active: form.is_active,
    }

    if (product) {
      await supabase.from('products').update(data).eq('id', product.id)
    } else {
      await supabase.from('products').insert(data)
    }
    setSaving(false)
    onSaved()
  }

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose} />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="fixed inset-0 z-50 overflow-y-auto bg-gray-50 p-4 sm:p-8">
        <div className="mx-auto max-w-3xl">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{product ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={onClose} className="p-2 text-gray-500 hover:text-gray-900"><X className="h-5 w-5" /></button>
            </div>

            <div className="mt-6 space-y-4">
              <div><label className="text-sm font-medium text-gray-700">Product Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field mt-1" /></div>
              <div><label className="text-sm font-medium text-gray-700">Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="input-field mt-1" /></div>

              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium text-gray-700">Price (Rs.)</label><input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field mt-1" /></div>
                <div><label className="text-sm font-medium text-gray-700">Sale Price (Rs.)</label><input type="number" value={form.sale_price} onChange={(e) => setForm({ ...form, sale_price: e.target.value })} className="input-field mt-1" /></div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div><label className="text-sm font-medium text-gray-700">SKU</label><input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="input-field mt-1" /></div>
                <div><label className="text-sm font-medium text-gray-700">Stock</label><input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field mt-1" /></div>
                <div><label className="text-sm font-medium text-gray-700">Low Stock Alert</label><input type="number" value={form.low_stock_threshold} onChange={(e) => setForm({ ...form, low_stock_threshold: e.target.value })} className="input-field mt-1" /></div>
              </div>

              <div><label className="text-sm font-medium text-gray-700">Category</label>
                <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input-field mt-1">
                  <option value="">None</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm font-medium text-gray-700">Colors (comma-separated)</label><input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} placeholder="Black, White, Blue" className="input-field mt-1" /></div>
                <div><label className="text-sm font-medium text-gray-700">Sizes (comma-separated)</label><input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} placeholder="S, M, L, XL" className="input-field mt-1" /></div>
              </div>

              {/* Images */}
              <div>
                <label className="text-sm font-medium text-gray-700">Product Images</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {images.map((img, i) => (
                    <div key={i} className="relative h-24 w-24 group">
                      <img src={img} alt="" className="h-full w-full rounded-xl object-cover" />
                      <button onClick={() => setImages(images.filter((_, idx) => idx !== i))} className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-error-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"><X className="h-3 w-3" /></button>
                    </div>
                  ))}
                  <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 hover:border-brand-500">
                    {uploading ? <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-brand-600" /> : <><Upload className="h-6 w-6 text-gray-400" /><span className="mt-1 text-2xs text-gray-500">Upload</span></>}
                    <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleUpload(e.target.files)} />
                  </label>
                </div>
                <div className="mt-2 flex gap-2">
                  <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Or paste image URL" className="input-field text-xs" />
                  <button onClick={() => { if (imageUrl.trim()) { setImages([...images, imageUrl.trim()]); setImageUrl('') } }} className="btn-secondary text-xs whitespace-nowrap">Add URL</button>
                </div>
              </div>

              {/* Specifications */}
              <div>
                <label className="text-sm font-medium text-gray-700">Specifications</label>
                <div className="mt-2 space-y-2">
                  {specs.map((s, i) => (
                    <div key={i} className="flex gap-2">
                      <input value={s.key} onChange={(e) => setSpecs(specs.map((sp, idx) => idx === i ? { ...sp, key: e.target.value } : sp))} placeholder="Key" className="input-field text-sm" />
                      <input value={s.value} onChange={(e) => setSpecs(specs.map((sp, idx) => idx === i ? { ...sp, value: e.target.value } : sp))} placeholder="Value" className="input-field text-sm" />
                      <button onClick={() => setSpecs(specs.filter((_, idx) => idx !== i))} className="p-2 text-gray-400 hover:text-error-500"><X className="h-4 w-4" /></button>
                    </div>
                  ))}
                  <button onClick={() => setSpecs([...specs, { key: '', value: '' }])} className="btn-ghost text-xs"><Plus className="h-3 w-3" /> Add Spec</button>
                </div>
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} className="h-4 w-4 rounded text-brand-600" /> Featured</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_trending} onChange={(e) => setForm({ ...form, is_trending: e.target.checked })} className="h-4 w-4 rounded text-brand-600" /> Trending</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="h-4 w-4 rounded text-brand-600" /> Active</label>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button onClick={handleSave} disabled={saving || !form.name} className="btn-primary">{saving ? 'Saving...' : 'Save Product'}</button>
                <button onClick={onClose} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  )
}
