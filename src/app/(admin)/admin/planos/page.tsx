export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'

export default async function PlanosPage() {
  const supabase = await createClient()
  const { data: plans } = await supabase.from('plans').select('*').order('price_brl')

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>Planos</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          Planos de assinatura disponíveis
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {plans?.map((plan: any) => (
          <div
            key={plan.id}
            className="rounded-2xl p-6"
            style={{ background: '#fff', border: '1px solid var(--border)' }}
          >
            <div className="mb-4">
              <span className="text-2xl" style={{ color: 'var(--gold)' }}>◇</span>
            </div>
            <h3 className="text-xl font-light mb-1" style={{ fontFamily: 'var(--font-serif)' }}>
              {plan.name}
            </h3>
            <p className="text-sm mb-4" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              {plan.description}
            </p>
            <p className="text-2xl font-light mb-1" style={{ fontFamily: 'var(--font-serif)' }}>
              R$ {Number(plan.price_brl).toFixed(2).replace('.', ',')}
            </p>
            <p className="text-xs mb-5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              {plan.max_couples === -1 ? 'Casais ilimitados' : `Até ${plan.max_couples} casais/mês`}
            </p>
            <ul className="space-y-2">
              {(plan.features as string[]).map((f: string, i: number) => (
                <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                  <span style={{ color: 'var(--gold)' }}>✓</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
