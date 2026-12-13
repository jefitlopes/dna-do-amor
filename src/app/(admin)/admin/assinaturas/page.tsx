export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { getStatusLabel, getStatusColor, formatDate } from '@/lib/utils'

export default async function AssinaturasPage() {
  const supabase = await createClient()

  const { data: assinaturas } = await supabase
    .from('subscriptions')
    .select(`
      id, status, starts_at, ends_at, notes,
      profiles (full_name, email),
      plans (name, price_brl)
    `)
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>Assinaturas</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          Gerencie as assinaturas dos celebrantes
        </p>
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ background: '#fff', border: '1px solid var(--border)' }}>
        {assinaturas && assinaturas.length > 0 ? (
          <table className="w-full text-sm" style={{ fontFamily: 'var(--font-sans)' }}>
            <thead style={{ background: 'var(--cream)' }}>
              <tr>
                {['Celebrante', 'Plano', 'Status', 'Início', 'Vencimento'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 font-medium" style={{ color: 'var(--muted)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {assinaturas.map((a: any) => (
                <tr key={a.id} style={{ borderTop: '1px solid var(--border)' }}>
                  <td className="px-5 py-4">
                    <p>{a.profiles?.full_name}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{a.profiles?.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p>{a.plans?.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                      R$ {Number(a.plans?.price_brl).toFixed(2).replace('.', ',')}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(a.status)}`}>
                      {getStatusLabel(a.status)}
                    </span>
                  </td>
                  <td className="px-5 py-4" style={{ color: 'var(--muted)' }}>{formatDate(a.starts_at)}</td>
                  <td className="px-5 py-4" style={{ color: 'var(--muted)' }}>{formatDate(a.ends_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-10 text-center">
            <p className="text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              Nenhuma assinatura encontrada.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
