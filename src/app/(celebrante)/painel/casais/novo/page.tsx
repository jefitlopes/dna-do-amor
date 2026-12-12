'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function NovoCasalPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    partner1_name: '',
    partner2_name: '',
    partner1_email: '',
    partner2_email: '',
    wedding_date: '',
    notes: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) { router.push('/auth/login'); return }

    const { data, error } = await supabase
      .from('couples')
      .insert({
        celebrant_id: user.id,
        partner1_name: form.partner1_name,
        partner2_name: form.partner2_name,
        partner1_email: form.partner1_email || null,
        partner2_email: form.partner2_email || null,
        wedding_date: form.wedding_date || null,
        notes: form.notes || null,
        status: 'pendente',
      })
      .select('id')
      .single()

    if (error) {
      setError('Erro ao cadastrar casal. Tente novamente.')
      setLoading(false)
      return
    }

    router.push(`/painel/casais/${data.id}`)
  }

  const inputStyle = {
    background: 'var(--cream)',
    border: '1px solid var(--border)',
    color: 'var(--foreground)',
    fontFamily: 'var(--font-sans)',
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <Link href="/painel/casais" className="text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          ← Voltar
        </Link>
        <h1 className="mt-3 text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>Novo Casal</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          Cadastre um novo casal para iniciar a jornada DNA do Amor
        </p>
      </div>

      <div className="rounded-2xl p-8" style={{ background: '#fff', border: '1px solid var(--border)' }}>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Parceiros */}
          <div>
            <p className="text-xs font-medium uppercase tracking-widest mb-4" style={{ color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}>
              Dados do Casal
            </p>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Nome do(a) Parceiro(a) 1', key: 'partner1_name', required: true },
                { label: 'Nome do(a) Parceiro(a) 2', key: 'partner2_name', required: true },
                { label: 'Email do(a) Parceiro(a) 1', key: 'partner1_email', required: false },
                { label: 'Email do(a) Parceiro(a) 2', key: 'partner2_email', required: false },
              ].map(field => (
                <div key={field.key}>
                  <label className="block text-sm mb-1.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                    {field.label} {field.required && <span style={{ color: 'var(--gold)' }}>*</span>}
                  </label>
                  <input
                    type={field.key.includes('email') ? 'email' : 'text'}
                    value={form[field.key as keyof typeof form]}
                    onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                    required={field.required}
                    className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                    style={inputStyle}
                    placeholder={field.key.includes('email') ? 'email@exemplo.com' : 'Nome completo'}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Data */}
          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              Data do Casamento
            </label>
            <input
              type="date"
              value={form.wedding_date}
              onChange={e => setForm(f => ({ ...f, wedding_date: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={inputStyle}
            />
          </div>

          {/* Notas */}
          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              Notas (uso interno)
            </label>
            <textarea
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              rows={3}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
              style={inputStyle}
              placeholder="Informações internas sobre o casal..."
            />
          </div>

          {error && (
            <p className="text-sm text-red-600" style={{ fontFamily: 'var(--font-sans)' }}>{error}</p>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 rounded-xl text-sm font-medium disabled:opacity-60"
              style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
            >
              {loading ? 'Cadastrando...' : 'Cadastrar Casal'}
            </button>
            <Link
              href="/painel/casais"
              className="px-6 py-3 rounded-xl text-sm text-center"
              style={{ border: '1px solid var(--border)', color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}
            >
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
