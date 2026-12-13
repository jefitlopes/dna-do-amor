export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { getStatusLabel, getStatusColor, formatDate } from '@/lib/utils'

export default async function CelebrantesPage() {
  const supabase = await createClient()

  const { data: celebrantes } = await supabase
    .from('profiles')
    .select(`
      id, full_name, email, phone, created_at,
      subscriptions (status, ends_at, plans (name))
    `)
    .eq('role', 'celebrante')
    .order('created_at', { ascending: false })

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>Celebrantes</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            {celebrantes?.length ?? 0} celebrante(s) cadastrado(s)
          </p>
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ background: '#fff', border: '1px solid var(--border)' }}>
        {celebrantes && celebrantes.length > 0 ? (
          <table className="w-full text-sm" style={{ fontFamily: 'var(--font-sans)' }}>
            <thead style={{ background: 'var(--cream)' }}>
              <tr>
                {['Nome', 'Email', 'Plano', 'Status', 'Cadastro'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 font-medium" style={{ color: 'var(--muted)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {celebrantes.map((c: any) => {
                const sub = c.subscriptions?.[0]
                return (
                  <tr key={c.id} style={{ borderTop: '1px solid var(--border)' }}>
                    <td className="px-5 py-4">{c.full_name}</td>
                    <td className="px-5 py-4" style={{ color: 'var(--muted)' }}>{c.email}</td>
                    <td className="px-5 py-4">{sub?.plans?.name ?? '—'}</td>
                    <td className="px-5 py-4">
                      {sub ? (
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(sub.status)}`}>
                          {getStatusLabel(sub.status)}
                        </span>
                      ) : (
                        <span className="text-xs" style={{ color: 'var(--muted)' }}>Sem plano</span>
                      )}
                    </td>
                    <td className="px-5 py-4" style={{ color: 'var(--muted)' }}>{formatDate(c.created_at)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <div className="p-10 text-center">
            <p className="text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              Nenhum celebrante cadastrado ainda.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
