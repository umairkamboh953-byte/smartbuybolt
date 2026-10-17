import { useEffect, useState } from 'react'
import { Save, CheckCircle2, Banknote, CreditCard, Wallet, Smartphone } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { PaymentSettings } from '../../types'
import { classNames } from '../../lib/utils'

export default function AdminPaymentSettings() {
  const [settings, setSettings] = useState<PaymentSettings[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    supabase.from('payment_settings').select('*').order('method').then(({ data }) => {
      setSettings((data ?? []) as PaymentSettings[])
      setLoading(false)
    })
  }, [])

  const updateSetting = (id: string, field: keyof PaymentSettings, value: string | boolean) => {
    setSettings(settings.map((s) => s.id === id ? { ...s, [field]: value } : s))
  }

  const handleSave = async () => {
    setSaving(true)
    for (const s of settings) {
      await supabase.from('payment_settings').update({
        is_active: s.is_active,
        account_title: s.account_title,
        account_number: s.account_number,
        bank_name: s.bank_name,
        instructions: s.instructions,
      }).eq('id', s.id)
    }
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (loading) return <div className="flex h-64 items-center justify-center"><div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-brand-600" /></div>

  const methodInfo: Record<string, { label: string; icon: typeof Banknote; color: string }> = {
    cod: { label: 'Cash on Delivery', icon: Banknote, color: 'text-success-600 bg-success-50' },
    bank_transfer: { label: 'Bank Transfer', icon: CreditCard, color: 'text-brand-600 bg-brand-50' },
    easypaisa: { label: 'EasyPaisa', icon: Wallet, color: 'text-success-500 bg-success-50' },
    jazzcash: { label: 'JazzCash', icon: Smartphone, color: 'text-error-500 bg-error-50' },
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Payment Settings</h1><p className="mt-1 text-sm text-gray-500">Configure payment methods and account details</p></div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? 'Saving...' : saved ? <><CheckCircle2 className="h-4 w-4" /> Saved!</> : <><Save className="h-4 w-4" /> Save Changes</>}</button>
      </div>

      <div className="mt-6 space-y-4">
        {settings.map((s) => {
          const info = methodInfo[s.method]
          const Icon = info?.icon || Banknote
          return (
            <div key={s.id} className="card p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={classNames('flex h-10 w-10 items-center justify-center rounded-xl', info?.color)}><Icon className="h-5 w-5" /></div>
                  <div><h2 className="font-bold">{info?.label || s.method}</h2><p className="text-xs text-gray-500 capitalize">{s.method}</p></div>
                </div>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={s.is_active} onChange={(e) => updateSetting(s.id, 'is_active', e.target.checked)} className="h-4 w-4 rounded text-brand-600" /> Active</label>
              </div>

              <div className="mt-4 space-y-3">
                <div><label className="text-sm font-medium text-gray-700">Payment Instructions</label><textarea value={s.instructions || ''} onChange={(e) => updateSetting(s.id, 'instructions', e.target.value)} rows={3} className="input-field mt-1" placeholder="Instructions shown to customers at checkout" /></div>

                {s.method !== 'cod' && (
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="text-sm font-medium text-gray-700">Account Title</label><input value={s.account_title || ''} onChange={(e) => updateSetting(s.id, 'account_title', e.target.value)} className="input-field mt-1" /></div>
                    <div><label className="text-sm font-medium text-gray-700">Account Number</label><input value={s.account_number || ''} onChange={(e) => updateSetting(s.id, 'account_number', e.target.value)} className="input-field mt-1" /></div>
                    {s.method === 'bank_transfer' && (
                      <div><label className="text-sm font-medium text-gray-700">Bank Name</label><input value={s.bank_name || ''} onChange={(e) => updateSetting(s.id, 'bank_name', e.target.value)} className="input-field mt-1" /></div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
