export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { FeedbackDnaForm } from './FeedbackDnaForm'

export default async function FeedbackDnaPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const supabase = await createClient()

  const { data: casal } = await supabase
    .from('couples')
    .select('id, partner1_name, partner2_name, status')
    .eq('access_token', token)
    .single()

  if (!casal) notFound()

  // Só pode responder se o relatório já foi entregue
  const acessoPermitido = ['analise_pronta', 'relatorio_entregue'].includes(casal.status)
  if (!acessoPermitido) redirect(`/jornada/${token}`)

  // Se já respondeu, mostra mensagem final
  const { data: feedbackExistente } = await supabase
    .from('feedback_dna_responses')
    .select('id')
    .eq('couple_id', casal.id)
    .single()

  if (feedbackExistente) {
    return <PaginaFinal partner1={casal.partner1_name} partner2={casal.partner2_name} />
  }

  return (
    <FeedbackDnaForm
      coupleId={casal.id}
      token={token}
      partner1={casal.partner1_name}
      partner2={casal.partner2_name}
    />
  )
}

function PaginaFinal({ partner1, partner2 }: { partner1: string; partner2: string }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center py-16">
      <div className="max-w-md">
        <span className="text-5xl" style={{ color: 'var(--gold)' }}>✦</span>

        <h1 className="mt-8 text-4xl font-light leading-tight" style={{ fontFamily: 'var(--font-serif)' }}>
          A jornada de{' '}
          <span style={{ color: 'var(--gold)' }}>{partner1}</span>
          {' & '}
          <span style={{ color: 'var(--gold)' }}>{partner2}</span>
          {' '}está completa.
        </h1>

        <div className="mt-6 w-10 mx-auto" style={{ height: '1px', background: 'var(--gold-light)' }} />

        <p className="mt-8 text-lg font-light italic leading-relaxed"
          style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)' }}>
          Obrigado por compartilhar o que sentiram.
        </p>

        <p className="mt-5 text-sm leading-relaxed"
          style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          Essa história — com tudo que ela carrega — agora está registrada.
          E isso não se perde.
        </p>
      </div>
    </main>
  )
}
