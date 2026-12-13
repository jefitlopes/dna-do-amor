export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { getStatusLabel, getStatusColor, formatDate } from '@/lib/utils'
import Link from 'next/link'

export default async function PainelCelebrante() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [
    { count: totalCasais },
    { count: formulariosPendentes },
    { count: analisesParaRevisar },
    { count: relatoriosEntregues },
  ] = await Promise.all([
    supabase.from('couples').select('*', { count: 'exact', head: true }).eq('celebrant_id', user!.id),
    supabase.from('couples').select('*', { count: 'exact', head: true }).eq('celebrant_id', user!.id).eq('status', 'formulario_enviado'),
    supabase.from('dna_analyses').select('*', { count: 'exact', head: true }).eq('celebrant_id', user!.id).eq('status', 'rascunho'),
    supabase.from('couples').select('*', { count: 'exact', head: true }).eq('celebrant_id', user!.id).eq('status', 'relatorio_entregue'),
  ])

  const { data: recentCouples } = await supabase
    .from('couples')
    .select('id, partner1_name, partner2_name, status, wedding_date, created_at')
    .eq('celebrant_id', user!.id)
    .order('created_at', { ascending: false })
    .limit(5)

  const stats = [
    { label: 'Total de Casais', value: totalCasais ?? 0, icon: '♡' },
    { label: 'Aguardando Formulário', value: formulariosPendentes ?? 0, icon: '◎' },
    { label: 'Análises para Revisar', value: analisesParaRevisar ?? 0, icon: '✦' },
    { label: 'Relatórios Entregues', value: relatoriosEntregues ?? 0, icon: '◈' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>Bem-vindo</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          Sua jornada DNA do Amor
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map(stat => (
          <div key={stat.label} className="rounded-2xl p-6" style={{ background: '#fff', border: '1px solid var(--border)' }}>
            <span className="text-xl" style={{ color: 'var(--gold)' }}>{stat.icon}</span>
            <p className="mt-3 text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>{stat.value}</p>
            <p className="mt-1 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Casais recentes */}
      <div className="rounded-2xl p-6" style={{ background: '#fff', border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>Casais Recentes</h2>
          <Link
            href="/painel/casais"
            className="text-xs"
            style={{ color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}
          >
            Ver todos →
          </Link>
        </div>

        {recentCouples && recentCouples.length > 0 ? (
          <table className="w-full text-sm" style={{ fontFamily: 'var(--font-sans)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Casal', 'Casamento', 'Status'].map(h => (
                  <th key={h} className="text-left pb-3 font-medium" style={{ color: 'var(--muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentCouples.map(c => (
                <tr key={c.id} style={{ borderTop: '1px solid var(--border)' }}>
                  <td className="py-3">
                    <Link href={`/painel/casais/${c.id}`} style={{ color: 'var(--gold)' }} className="hover:underline">
                      {c.partner1_name} & {c.partner2_name}
                    </Link>
                  </td>
                  <td className="py-3" style={{ color: 'var(--muted)' }}>{formatDate(c.wedding_date)}</td>
                  <td className="py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(c.status)}`}>
                      {getStatusLabel(c.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-8">
            <p className="text-sm mb-4" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              Você ainda não cadastrou nenhum casal.
            </p>
            <Link
              href="/painel/casais/novo"
              className="inline-block px-5 py-2.5 rounded-xl text-sm"
              style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
            >
              Cadastrar primeiro casal
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
