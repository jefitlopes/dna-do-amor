export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { FeedbackJornadaForm } from './FeedbackJornadaForm'

export default async function FeedbackJornadaPage({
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

  // Só pode responder feedback se a jornada foi concluída
  const jornadaConcluida = ['formulario_respondido', 'analise_pendente', 'analise_pronta', 'relatorio_entregue'].includes(casal.status)
  if (!jornadaConcluida) redirect(`/jornada/${token}`)

  // Se já respondeu o feedback, vai para obrigado
  const { data: feedbackExistente } = await supabase
    .from('feedback_jornada_responses')
    .select('id')
    .eq('couple_id', casal.id)
    .single()

  if (feedbackExistente) redirect(`/jornada/${token}/obrigado`)

  return (
    <FeedbackJornadaForm
      coupleId={casal.id}
      token={token}
      partner1={casal.partner1_name}
      partner2={casal.partner2_name}
    />
  )
}
