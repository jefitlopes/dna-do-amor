export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [
    { count: totalCelebrantes },
    { count: totalCasais },
    { count: totalAnalises },
    { count: assinaturasAtivas },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'celebrante'),
    supabase.from('couples').select('*', { count: 'exact', head: true }),
    supabase.from('dna_analyses').select('*', { count: 'exact', head: true }),
    supabase.from('subscriptions').select('*', { count: 'exact', head: true }).eq('status', 'active'),
  ])

  const stats = [
    { label: 'Celebrantes', value: totalCelebrantes ?? 0, icon: '◎' },
    { label: 'Casais', value: totalCasais ?? 0, icon: '♡' },
    { label: 'Análises DNA', value: totalAnalises ?? 0, icon: '✦' },
    { label: 'Assinaturas Ativas', value: assinaturasAtivas ?? 0, icon: '◆' },
  ]

  const { data: recentCelebrantes } = await supabase
    .from('profiles')
    .select('id, full_name, email, created_at')
    .eq('role', 'celebrante')
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
          Painel Administrativo
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          Visão geral da plataforma DNA do Amor
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map(stat => (
          <div
            key={stat.label}
            className="rounded-2xl p-6"
            style={{ background: '#fff', border: '1px solid var(--border)' }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xl" style={{ color: 'var(--gold)' }}>{stat.icon}</span>
            </div>
            <p className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
              {stat.value}
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Celebrantes recentes */}
      <div className="rounded-2xl p-6" style={{ background: '#fff', border: '1px solid var(--border)' }}>
        <h2 className="text-lg font-light mb-5" style={{ fontFamily: 'var(--font-serif)' }}>
          Celebrantes Recentes
        </h2>
        {recentCelebrantes && recentCelebrantes.length > 0 ? (
          <table className="w-full text-sm" style={{ fontFamily: 'var(--font-sans)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                <th className="text-left pb-3 font-medium" style={{ color: 'var(--muted)' }}>Nome</th>
                <th className="text-left pb-3 font-medium" style={{ color: 'var(--muted)' }}>Email</th>
                <th className="text-left pb-3 font-medium" style={{ color: 'var(--muted)' }}>Desde</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {recentCelebrantes.map(c => (
                <tr key={c.id}>
                  <td className="py-3">{c.full_name}</td>
                  <td className="py-3" style={{ color: 'var(--muted)' }}>{c.email}</td>
                  <td className="py-3" style={{ color: 'var(--muted)' }}>
                    {new Date(c.created_at).toLocaleDateString('pt-BR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Nenhum celebrante cadastrado ainda.
          </p>
        )}
      </div>
    </div>
  )
}
