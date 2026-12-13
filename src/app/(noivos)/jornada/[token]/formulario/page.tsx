export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { JornadaForm } from './JornadaForm'

export default async function FormularioPage({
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

  const jaRespondeu = ['formulario_respondido', 'analise_pendente', 'analise_pronta', 'relatorio_entregue'].includes(casal.status)
  if (jaRespondeu) redirect(`/jornada/${token}`)

  return (
    <JornadaForm
      coupleId={casal.id}
      token={token}
      partner1={casal.partner1_name}
      partner2={casal.partner2_name}
    />
  )
}
