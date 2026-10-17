import { useEffect, useState } from 'react'
import { Save, CheckCircle2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { StoreSettings } from '../../types'

export default function AdminSettings() {
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    supabase.from('store_settings').select('*').limit(1).maybeSingle().then(({ data }) => {
      setSettings(data as StoreSettings)
      setLoading(false)
    })
  }, [])

  const handleSave = async () => {
    if (!settings) return
    setSaving(true)
    await supabase.from('store_settings').update({
      hero_title: settings.hero_title,
      hero_subtitle: settings.hero_subtitle,
      hero_badge: settings.hero_badge,
      hero_image_url: settings.hero_image_url,
      promo_banner: settings.promo_banner,
      promo_banner_active: settings.promo_banner_active,
      contact_email: settings.contact_email,
      contact_phone: settings.contact_phone,
      contact_address: settings.contact_address,
      facebook_url: settings.facebook_url,
      instagram_url: settings.instagram_url,
      twitter_url: settings.twitter_url,
      youtube_url: settings.youtube_url,
      free_shipping_threshold: settings.free_shipping_threshold,
      default_shipping_cost: settings.default_shipping_cost,
      flash_deal_ends_at: settings.flash_deal_ends_at,
    }).eq('id', settings.id)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (loading || !settings) return <div className="flex h-64 items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-brand-600" /></div>

  return (
    <div>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Store Settings</h1><p className="mt-1 text-sm text-gray-500">Manage your homepage and store information</p></div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? 'Saving...' : saved ? <><CheckCircle2 className="h-4 w-4" /> Saved!</> : <><Save className="h-4 w-4" /> Save Changes</>}</button>
      </div>

      <div className="mt-6 space-y-6">
        {/* Hero Section */}
        <div className="card p-6">
          <h2 className="text-base font-bold">Homepage Hero</h2>
          <div className="mt-4 space-y-4">
            <div><label className="text-sm font-medium text-gray-700">Hero Badge Text</label><input value={settings.hero_badge} onChange={(e) => setSettings({ ...settings, hero_badge: e.target.value })} className="input-field mt-1" /></div>
            <div><label className="text-sm font-medium text-gray-700">Hero Title</label><input value={settings.hero_title} onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })} className="input-field mt-1" /></div>
            <div><label className="text-sm font-medium text-gray-700">Hero Subtitle</label><textarea value={settings.hero_subtitle} onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })} rows={2} className="input-field mt-1" /></div>
            <div><label className="text-sm font-medium text-gray-700">Hero Image URL</label><input value={settings.hero_image_url || ''} onChange={(e) => setSettings({ ...settings, hero_image_url: e.target.value })} className="input-field mt-1" /></div>
          </div>
        </div>

        {/* Promo Banner */}
        <div className="card p-6">
          <h2 className="text-base font-bold">Promotional Banner</h2>
          <div className="mt-4 space-y-4">
            <div><label className="text-sm font-medium text-gray-700">Banner Text</label><input value={settings.promo_banner || ''} onChange={(e) => setSettings({ ...settings, promo_banner: e.target.value })} className="input-field mt-1" /></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={settings.promo_banner_active} onChange={(e) => setSettings({ ...settings, promo_banner_active: e.target.checked })} className="h-4 w-4 rounded text-brand-600" /> Show promotional banner</label>
          </div>
        </div>

        {/* Flash Deals */}
        <div className="card p-6">
          <h2 className="text-base font-bold">Flash Deals Timer</h2>
          <div className="mt-4">
            <label className="text-sm font-medium text-gray-700">Flash Deal End Date & Time</label>
            <input
              type="datetime-local"
              value={settings.flash_deal_ends_at ? new Date(settings.flash_deal_ends_at).toISOString().slice(0, 16) : ''}
              onChange={(e) => setSettings({ ...settings, flash_deal_ends_at: e.target.value ? new Date(e.target.value).toISOString() : null })}
              className="input-field mt-1"
            />
          </div>
        </div>

        {/* Shipping */}
        <div className="card p-6">
          <h2 className="text-base font-bold">Shipping Settings</h2>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div><label className="text-sm font-medium text-gray-700">Free Shipping Threshold (Rs.)</label><input type="number" value={settings.free_shipping_threshold} onChange={(e) => setSettings({ ...settings, free_shipping_threshold: Number(e.target.value) })} className="input-field mt-1" /></div>
            <div><label className="text-sm font-medium text-gray-700">Default Shipping Cost (Rs.)</label><input type="number" value={settings.default_shipping_cost} onChange={(e) => setSettings({ ...settings, default_shipping_cost: Number(e.target.value) })} className="input-field mt-1" /></div>
          </div>
        </div>

        {/* Contact */}
        <div className="card p-6">
          <h2 className="text-base font-bold">Contact Information</h2>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div><label className="text-sm font-medium text-gray-700">Contact Email</label><input value={settings.contact_email} onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })} className="input-field mt-1" /></div>
            <div><label className="text-sm font-medium text-gray-700">Contact Phone</label><input value={settings.contact_phone} onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })} className="input-field mt-1" /></div>
          </div>
          <div className="mt-4"><label className="text-sm font-medium text-gray-700">Address</label><input value={settings.contact_address} onChange={(e) => setSettings({ ...settings, contact_address: e.target.value })} className="input-field mt-1" /></div>
        </div>

        {/* Social Links */}
        <div className="card p-6">
          <h2 className="text-base font-bold">Social Media Links</h2>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div><label className="text-sm font-medium text-gray-700">Facebook</label><input value={settings.facebook_url || ''} onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })} className="input-field mt-1" /></div>
            <div><label className="text-sm font-medium text-gray-700">Instagram</label><input value={settings.instagram_url || ''} onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })} className="input-field mt-1" /></div>
            <div><label className="text-sm font-medium text-gray-700">Twitter/X</label><input value={settings.twitter_url || ''} onChange={(e) => setSettings({ ...settings, twitter_url: e.target.value })} className="input-field mt-1" /></div>
            <div><label className="text-sm font-medium text-gray-700">YouTube</label><input value={settings.youtube_url || ''} onChange={(e) => setSettings({ ...settings, youtube_url: e.target.value })} className="input-field mt-1" /></div>
          </div>
        </div>

        <div className="flex justify-end">
          <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? 'Saving...' : saved ? <><CheckCircle2 className="h-4 w-4" /> Saved!</> : <><Save className="h-4 w-4" /> Save All Changes</>}</button>
        </div>
      </div>
    </div>
  )
}
