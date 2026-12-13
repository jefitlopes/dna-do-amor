export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { AnaliseEditor } from './AnaliseEditor'

export default async function AnalisePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: casal } = await supabase
    .from('couples')
    .select('id, partner1_name, partner2_name, status, access_token')
    .eq('id', id)
    .eq('celebrant_id', user!.id)
    .single()

  if (!casal) notFound()

  const { data: jornada } = await supabase
    .from('jornada_responses')
    .select('id, submitted_at')
    .eq('couple_id', id)
    .single()

  const { data: analise } = await supabase
    .from('dna_analyses')
    .select('*')
    .eq('couple_id', id)
    .single()

  return (
    <div className="max-w-4xl">
      {/* Cabeçalho */}
      <div className="mb-8">
        <Link
          href={`/painel/casais/${id}`}
          className="text-sm"
          style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}
        >
          ← {casal.partner1_name} & {casal.partner2_name}
        </Link>
        <h1 className="mt-3 text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
          Análise DNA do Amor
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          {casal.partner1_name} & {casal.partner2_name}
        </p>
      </div>

      {!jornada ? (
        <div
          className="rounded-2xl p-10 text-center"
          style={{ background: '#fff', border: '1px solid var(--border)' }}
        >
          <span className="text-4xl" style={{ color: 'var(--gold-light)' }}>✦</span>
          <p className="mt-4 text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            O casal ainda não respondeu a Jornada.
          </p>
          <p className="mt-2 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Envie o link da jornada para os noivos antes de gerar a análise.
          </p>
          <Link
            href={`/painel/casais/${id}`}
            className="mt-6 inline-block px-5 py-2.5 rounded-xl text-sm"
            style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
          >
            Ver link da Jornada
          </Link>
        </div>
      ) : (
        <AnaliseEditor
          coupleId={id}
          partner1={casal.partner1_name}
          partner2={casal.partner2_name}
          accessToken={casal.access_token}
          analise={analise}
          jornadaDate={jornada.submitted_at}
        />
      )}
    </div>
  )
}
