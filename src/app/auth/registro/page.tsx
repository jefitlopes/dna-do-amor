'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function RegistroPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirm) {
      setError('As senhas não coincidem.')
      return
    }
    if (form.password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.')
      return
    }

    setLoading(true)
    const supabase = createClient()

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { full_name: form.name, role: 'celebrante' },
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--cream)' }}>
        <div className="text-center max-w-md">
          <span className="text-5xl" style={{ color: 'var(--gold)' }}>✦</span>
          <h2 className="mt-4 text-2xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Conta criada com sucesso
          </h2>
          <p className="mt-3 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Verifique seu email para confirmar o cadastro. Após a confirmação, o administrador ativará sua assinatura.
          </p>
          <Link
            href="/auth/login"
            className="mt-6 inline-block px-6 py-3 rounded-xl text-sm"
            style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
          >
            Ir para o login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--cream)' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <span className="text-4xl" style={{ color: 'var(--gold)' }}>✦</span>
          <h1 className="mt-3 text-3xl font-light tracking-wide" style={{ fontFamily: 'var(--font-serif)' }}>
            DNA do Amor
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Crie sua conta de celebrante
          </p>
        </div>

        <div className="rounded-2xl p-8 shadow-sm" style={{ background: '#fff', border: '1px solid var(--border)' }}>
          <form onSubmit={handleRegister} className="space-y-5">
            {[
              { label: 'Nome completo', key: 'name', type: 'text', placeholder: 'Seu nome' },
              { label: 'Email', key: 'email', type: 'email', placeholder: 'seu@email.com' },
              { label: 'Senha', key: 'password', type: 'password', placeholder: '••••••••' },
              { label: 'Confirmar senha', key: 'confirm', type: 'password', placeholder: '••••••••' },
            ].map(field => (
              <div key={field.key}>
                <label className="block text-sm mb-1.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                  {field.label}
                </label>
                <input
                  type={field.type}
                  value={form[field.key as keyof typeof form]}
                  onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                  required
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                  style={{
                    background: 'var(--cream)',
                    border: '1px solid var(--border)',
                    color: 'var(--foreground)',
                    fontFamily: 'var(--font-sans)',
                  }}
                  placeholder={field.placeholder}
                />
              </div>
            ))}

            {error && (
              <p className="text-sm text-red-600" style={{ fontFamily: 'var(--font-sans)' }}>{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-medium transition-opacity disabled:opacity-60"
              style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
            >
              {loading ? 'Criando conta...' : 'Criar conta'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Já tem conta?{' '}
            <Link href="/auth/login" style={{ color: 'var(--gold)' }} className="hover:underline">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
