import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { User, Package, Heart, MapPin, LogOut, Settings, Plus, Trash2, Check } from 'lucide-react'
import { useAuth } from '../stores/AuthContext'
import { supabase } from '../lib/supabase'
import { formatPKR, formatDate, classNames, getInitials } from '../lib/utils'
import type { Order, OrderStatus, Address } from '../types'
import EmptyState from '../components/EmptyState'
import { ShoppingBag } from 'lucide-react'

const statusColors: Record<OrderStatus, string> = {
  pending: 'bg-warning-100 text-warning-700',
  payment_verification_pending: 'bg-accent-100 text-accent-700',
  confirmed: 'bg-brand-100 text-brand-700',
  processing: 'bg-brand-100 text-brand-700',
  shipped: 'bg-brand-100 text-brand-700',
  out_for_delivery: 'bg-brand-100 text-brand-700',
  delivered: 'bg-success-100 text-success-700',
  cancelled: 'bg-error-100 text-error-700',
  refunded: 'bg-gray-100 text-gray-700',
}

const statusLabels: Record<OrderStatus, string> = {
  pending: 'Pending',
  payment_verification_pending: 'Payment Verification Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
}

export default function Account() {
  const { user, profile, signOut, updateProfile, isAdmin } = useAuth()
  const [tab, setTab] = useState<'orders' | 'profile' | 'addresses' | 'wishlist'>('orders')
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState(profile?.full_name || '')
  const [editPhone, setEditPhone] = useState(profile?.phone || '')
  const [addresses, setAddresses] = useState<Address[]>(profile?.addresses || [])
  const [showAddrForm, setShowAddrForm] = useState(false)
  const [newAddr, setNewAddr] = useState<Address>({ label: '', full_name: '', phone: '', address: '', city: '', province: 'Punjab', postal_code: '', is_default: false })

  useEffect(() => {
    if (!user) return
    supabase.from('orders').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).then(({ data }) => {
      setOrders((data ?? []) as Order[])
      setLoading(false)
    })
  }, [user])

  useEffect(() => {
    if (profile) {
      setEditName(profile.full_name || '')
      setEditPhone(profile.phone || '')
      setAddresses(profile.addresses || [])
    }
  }, [profile])

  if (!user) return <Navigate to="/login" replace />

  const handleSaveProfile = async () => {
    await updateProfile({ full_name: editName, phone: editPhone })
    setEditing(false)
  }

  const handleSaveAddress = async () => {
    const updated = [...addresses, newAddr]
    if (newAddr.is_default) updated.forEach((a) => { if (a !== newAddr) a.is_default = false })
    setAddresses(updated)
    await updateProfile({ addresses: updated })
    setShowAddrForm(false)
    setNewAddr({ label: '', full_name: '', phone: '', address: '', city: '', province: 'Punjab', postal_code: '', is_default: false })
  }

  const handleDeleteAddress = async (idx: number) => {
    const updated = addresses.filter((_, i) => i !== idx)
    setAddresses(updated)
    await updateProfile({ addresses: updated })
  }

  const tabs = [
    { id: 'orders' as const, label: 'My Orders', icon: Package },
    { id: 'profile' as const, label: 'Profile', icon: User },
    { id: 'addresses' as const, label: 'Addresses', icon: MapPin },
    { id: 'wishlist' as const, label: 'Wishlist', icon: Heart },
  ]

  return (
    <div className="container-app py-8">
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">{getInitials(profile?.full_name || user.email || 'U')}</div>
        <div>
          <h1 className="text-2xl font-bold">{profile?.full_name || 'My Account'}</h1>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
        {isAdmin && <Link to="/admin" className="ml-auto btn-secondary text-sm">Admin Panel</Link>}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-4">
        {/* Sidebar */}
        <aside className="lg:col-span-1">
          <div className="card p-2">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={classNames('flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors', tab === t.id ? 'bg-brand-50 text-brand-700' : 'text-gray-600 hover:bg-gray-50')}>
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
            <button onClick={() => signOut()} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-error-600 hover:bg-error-50">
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </aside>

        {/* Content */}
        <div className="lg:col-span-3">
          {tab === 'orders' && (
            <div>
              <h2 className="text-lg font-bold mb-4">My Orders</h2>
              {loading ? (
                <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
              ) : orders.length === 0 ? (
                <EmptyState icon={ShoppingBag} title="No orders yet" description="Your orders will appear here" action={<Link to="/shop" className="btn-primary">Start Shopping</Link>} />
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold">{order.order_number}</p>
                          <p className="text-xs text-gray-500">{formatDate(order.created_at)} • {order.items.length} item(s)</p>
                        </div>
                        <span className={classNames('badge', statusColors[order.status])}>{statusLabels[order.status]}</span>
                      </div>
                      <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-hide">
                        {order.items.slice(0, 4).map((item, i) => (
                          <img key={i} src={item.image} alt="" className="h-14 w-14 rounded-lg object-cover" loading="lazy" />
                        ))}
                        {order.items.length > 4 && <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100 text-xs font-semibold text-gray-500">+{order.items.length - 4}</div>}
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-sm text-gray-600">Total: <span className="font-bold text-gray-900">{formatPKR(order.total)}</span></span>
                        <span className="text-xs capitalize text-gray-500">{order.payment_method === 'cod' ? 'Cash on Delivery' : order.payment_method}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'profile' && (
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Profile Information</h2>
                {!editing && <button onClick={() => setEditing(true)} className="btn-ghost text-sm">Edit</button>}
              </div>
              <div className="mt-4 space-y-4">
                <div><label className="text-sm font-medium text-gray-700">Full Name</label>
                  {editing ? <input value={editName} onChange={(e) => setEditName(e.target.value)} className="input-field mt-1" /> : <p className="mt-1 text-sm font-medium">{profile?.full_name || 'Not set'}</p>}
                </div>
                <div><label className="text-sm font-medium text-gray-700">Email</label><p className="mt-1 text-sm font-medium text-gray-500">{user.email}</p></div>
                <div><label className="text-sm font-medium text-gray-700">Phone</label>
                  {editing ? <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="input-field mt-1" /> : <p className="mt-1 text-sm font-medium">{profile?.phone || 'Not set'}</p>}
                </div>
                {editing && <div className="flex gap-2"><button onClick={handleSaveProfile} className="btn-primary">Save</button><button onClick={() => setEditing(false)} className="btn-secondary">Cancel</button></div>}
              </div>
            </div>
          )}

          {tab === 'addresses' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Saved Addresses</h2>
                <button onClick={() => setShowAddrForm(!showAddrForm)} className="btn-secondary text-sm"><Plus className="h-4 w-4" /> Add New</button>
              </div>
              {showAddrForm && (
                <div className="card p-4 mb-4 space-y-3">
                  <input value={newAddr.label} onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })} placeholder="Address label (e.g. Home, Office)" className="input-field" />
                  <div className="grid grid-cols-2 gap-3">
                    <input value={newAddr.full_name} onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })} placeholder="Full name" className="input-field" />
                    <input value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} placeholder="Phone" className="input-field" />
                  </div>
                  <input value={newAddr.address} onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })} placeholder="Street address" className="input-field" />
                  <div className="grid grid-cols-2 gap-3">
                    <input value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} placeholder="City" className="input-field" />
                    <input value={newAddr.postal_code} onChange={(e) => setNewAddr({ ...newAddr, postal_code: e.target.value })} placeholder="Postal code" className="input-field" />
                  </div>
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={newAddr.is_default} onChange={(e) => setNewAddr({ ...newAddr, is_default: e.target.checked })} /> Set as default</label>
                  <button onClick={handleSaveAddress} className="btn-primary">Save Address</button>
                </div>
              )}
              {addresses.length === 0 ? (
                <EmptyState icon={MapPin} title="No saved addresses" description="Add an address for faster checkout" />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {addresses.map((addr, i) => (
                    <div key={i} className="card p-4">
                      <div className="flex items-center justify-between">
                        <span className="badge bg-brand-100 text-brand-700">{addr.label}</span>
                        <button onClick={() => handleDeleteAddress(i)} className="text-gray-400 hover:text-error-500"><Trash2 className="h-4 w-4" /></button>
                      </div>
                      <p className="mt-2 text-sm font-semibold">{addr.full_name}</p>
                      <p className="mt-1 text-sm text-gray-600">{addr.address}</p>
                      <p className="text-sm text-gray-600">{addr.city}, {addr.province} {addr.postal_code}</p>
                      <p className="mt-1 text-sm text-gray-500">{addr.phone}</p>
                      {addr.is_default && <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-success-600"><Check className="h-3 w-3" /> Default</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div>
              <h2 className="text-lg font-bold mb-4">My Wishlist</h2>
              <p className="text-sm text-gray-500">Visit your <Link to="/wishlist" className="font-semibold text-brand-600">wishlist page</Link> to see all saved items.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
