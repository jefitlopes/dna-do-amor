export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { getStatusLabel, getStatusColor, formatDate } from '@/lib/utils'
import Link from 'next/link'

export default async function CasaisPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: casais } = await supabase
    .from('couples')
    .select('id, partner1_name, partner2_name, partner1_email, partner2_email, wedding_date, status, access_token, created_at')
    .eq('celebrant_id', user!.id)
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>Meus Casais</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            {casais?.length ?? 0} casal(is) cadastrado(s)
          </p>
        </div>
        <Link
          href="/painel/casais/novo"
          className="px-5 py-2.5 rounded-xl text-sm font-medium"
          style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
        >
          + Novo Casal
        </Link>
      </div>

      {casais && casais.length > 0 ? (
        <div className="rounded-2xl overflow-hidden" style={{ background: '#fff', border: '1px solid var(--border)' }}>
          <table className="w-full text-sm" style={{ fontFamily: 'var(--font-sans)' }}>
            <thead style={{ background: 'var(--cream)' }}>
              <tr>
                {['Casal', 'Casamento', 'Status', 'Link da Jornada', ''].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 font-medium" style={{ color: 'var(--muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {casais.map(c => (
                <tr key={c.id} style={{ borderTop: '1px solid var(--border)' }}>
                  <td className="px-5 py-4">
                    <p className="font-medium">{c.partner1_name} & {c.partner2_name}</p>
                    {c.partner1_email && (
                      <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{c.partner1_email}</p>
                    )}
                  </td>
                  <td className="px-5 py-4" style={{ color: 'var(--muted)' }}>{formatDate(c.wedding_date)}</td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(c.status)}`}>
                      {getStatusLabel(c.status)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <code className="text-xs px-2 py-1 rounded" style={{ background: 'var(--cream)', color: 'var(--muted)' }}>
                      /jornada/{c.access_token.slice(0, 12)}...
                    </code>
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/painel/casais/${c.id}`}
                      className="text-xs"
                      style={{ color: 'var(--gold)' }}
                    >
                      Ver →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl p-12 text-center" style={{ background: '#fff', border: '1px solid var(--border)' }}>
          <span className="text-4xl" style={{ color: 'var(--gold-light)' }}>♡</span>
          <p className="mt-4 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Nenhum casal cadastrado ainda.
          </p>
          <Link
            href="/painel/casais/novo"
            className="mt-4 inline-block px-5 py-2.5 rounded-xl text-sm"
            style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
          >
            Cadastrar primeiro casal
          </Link>
        </div>
      )}
    </div>
  )
}
