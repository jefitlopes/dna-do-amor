import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center" style={{ background: 'var(--cream)' }}>
      <div className="max-w-xl">
        <span className="text-5xl" style={{ color: 'var(--gold)' }}>✦</span>

        <h1
          className="mt-6 text-5xl font-light leading-tight"
          style={{ fontFamily: 'var(--font-serif)', color: 'var(--foreground)' }}
        >
          DNA do Amor
        </h1>

        <p
          className="mt-4 text-lg font-light leading-relaxed"
          style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)', fontStyle: 'italic' }}
        >
          Revele a identidade relacional única de cada casal.
        </p>

        <div
          className="mt-4 w-16 mx-auto"
          style={{ height: '1px', background: 'var(--gold-light)' }}
        />

        <p
          className="mt-6 text-sm leading-relaxed"
          style={{ fontFamily: 'var(--font-sans)', color: 'var(--muted)' }}
        >
          A plataforma para celebrantes que transforma histórias de amor
          em narrativas únicas e inesquecíveis.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/auth/login"
            className="px-8 py-3.5 rounded-xl text-sm font-medium"
            style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
          >
            Acessar plataforma
          </Link>
          <Link
            href="/auth/registro"
            className="px-8 py-3.5 rounded-xl text-sm"
            style={{
              border: '1px solid var(--border)',
              color: 'var(--muted)',
              fontFamily: 'var(--font-sans)',
            }}
          >
            Criar conta
          </Link>
        </div>
      </div>
    </main>
  )
}
