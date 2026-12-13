export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { createClient as createAdmin } from '@supabase/supabase-js'
import { notFound } from 'next/navigation'
import { gerarSlides } from '@/lib/slides'
import { ResultadoViewer } from './ResultadoViewer'

export default async function ResultadoPage({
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

  const { data: analise } = await supabase
    .from('dna_analyses')
    .select('*')
    .eq('couple_id', casal.id)
    .single()

  // Se não publicado, mostra espera
  if (!analise || analise.status !== 'publicado') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-md">
          <span className="text-4xl" style={{ color: 'var(--gold)' }}>✦</span>
          <h1 className="mt-6 text-3xl font-light leading-tight" style={{ fontFamily: 'var(--font-serif)' }}>
            {casal.partner1_name} & {casal.partner2_name}
          </h1>
          <div className="mt-5 w-10 mx-auto" style={{ height: '1px', background: 'var(--gold-light)' }} />
          <p className="mt-7 text-lg font-light italic" style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)' }}>
            O DNA do Amor de vocês está sendo preparado.
          </p>
          <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Seu celebrante está analisando cada palavra da jornada de vocês
            com o cuidado que a história merece.
            <br /><br />
            Em breve este espaço se abrirá para vocês.
          </p>
        </div>
      </main>
    )
  }

  // Marca como entregue (apenas uma vez)
  if (casal.status === 'analise_pronta') {
    const admin = createAdmin(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )
    await admin
      .from('couples')
      .update({ status: 'relatorio_entregue' })
      .eq('id', casal.id)
  }

  const slides = gerarSlides(
    analise as any,
    casal.partner1_name,
    casal.partner2_name
  )

  return (
    <ResultadoViewer
      slides={slides}
      partner1={casal.partner1_name}
      partner2={casal.partner2_name}
      token={token}
      coupleId={casal.id}
    />
  )
}
