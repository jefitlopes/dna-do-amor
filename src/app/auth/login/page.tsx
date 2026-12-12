'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError('Email ou senha incorretos.')
      setLoading(false)
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single()

    if (profile?.role === 'admin') {
      router.push('/admin')
    } else {
      router.push('/painel')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--cream)' }}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-block mb-4">
            <span className="text-4xl" style={{ color: 'var(--gold)' }}>✦</span>
          </div>
          <h1 className="text-3xl font-light tracking-wide" style={{ fontFamily: 'var(--font-serif)', color: 'var(--foreground)' }}>
            DNA do Amor
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Acesse sua conta
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8 shadow-sm" style={{ background: '#fff', border: '1px solid var(--border)' }}>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{
                  background: 'var(--cream)',
                  border: '1px solid var(--border)',
                  color: 'var(--foreground)',
                  fontFamily: 'var(--font-sans)',
                }}
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                Senha
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                style={{
                  background: 'var(--cream)',
                  border: '1px solid var(--border)',
                  color: 'var(--foreground)',
                  fontFamily: 'var(--font-sans)',
                }}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600" style={{ fontFamily: 'var(--font-sans)' }}>{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-medium transition-opacity disabled:opacity-60"
              style={{
                background: 'var(--gold)',
                color: '#fff',
                fontFamily: 'var(--font-sans)',
              }}
            >
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Não tem conta?{' '}
            <Link href="/auth/registro" style={{ color: 'var(--gold)' }} className="hover:underline">
              Solicitar acesso
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
