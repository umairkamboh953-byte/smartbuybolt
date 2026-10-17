import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { StoreSettings } from '../types'

export default function Contact() {
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)

  useEffect(() => {
    supabase.from('store_settings').select('*').limit(1).maybeSingle().then(({ data }) => { if (data) setSettings(data as StoreSettings) })
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSent(true)
    setForm({ name: '', email: '', message: '' })
    setTimeout(() => setSent(false), 4000)
  }

  return (
    <div className="container-app py-8">
      <h1 className="text-2xl font-bold sm:text-3xl">Contact Us</h1>
      <p className="mt-1 text-sm text-gray-500">We're here to help. Reach out anytime!</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          {settings?.contact_email && (
            <div className="card p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50"><Mail className="h-5 w-5 text-brand-600" /></div>
              <div><p className="text-xs text-gray-500">Email</p><p className="text-sm font-semibold">{settings.contact_email}</p></div>
            </div>
          )}
          {settings?.contact_phone && (
            <div className="card p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50"><Phone className="h-5 w-5 text-brand-600" /></div>
              <div><p className="text-xs text-gray-500">Phone</p><p className="text-sm font-semibold">{settings.contact_phone}</p></div>
            </div>
          )}
          {settings?.contact_address && (
            <div className="card p-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50"><MapPin className="h-5 w-5 text-brand-600" /></div>
              <div><p className="text-xs text-gray-500">Address</p><p className="text-sm font-semibold">{settings.contact_address}</p></div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="card p-6">
            <h2 className="text-lg font-bold">Send us a message</h2>
            {sent ? (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 flex flex-col items-center gap-3 py-8 text-center">
                <CheckCircle2 className="h-12 w-12 text-success-500" />
                <p className="text-sm font-semibold text-success-600">Message sent successfully!</p>
                <p className="text-sm text-gray-500">We'll get back to you within 24 hours.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div><label className="text-sm font-medium text-gray-700">Your Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="input-field mt-1" /></div>
                <div><label className="text-sm font-medium text-gray-700">Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="input-field mt-1" /></div>
                <div><label className="text-sm font-medium text-gray-700">Message</label><textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required rows={5} className="input-field mt-1" /></div>
                <button type="submit" className="btn-primary">Send Message <Send className="h-4 w-4" /></button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
