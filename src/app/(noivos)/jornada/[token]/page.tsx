export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export default async function JornadaWelcomePage({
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

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-lg text-center">

        {/* Marca */}
        <div className="mb-12">
          <span className="text-3xl" style={{ color: 'var(--gold)' }}>✦</span>
          <p className="mt-2 text-xs tracking-widest uppercase" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            DNA do Amor
          </p>
        </div>

        {/* Título */}
        <h1
          className="text-4xl sm:text-5xl font-light leading-tight"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {casal.partner1_name}
          <span style={{ color: 'var(--gold)' }}> & </span>
          {casal.partner2_name}
        </h1>

        <div className="mt-6 w-12 mx-auto" style={{ height: '1px', background: 'var(--gold-light)' }} />

        {jaRespondeu ? (
          <div className="mt-8">
            <p className="text-lg font-light italic mb-6" style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)' }}>
              A jornada de vocês já foi registrada.
            </p>
            <p className="text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              Em breve o celebrante entrará em contato com o resultado do DNA do Amor de vocês.
            </p>
          </div>
        ) : (
          <>
            <p
              className="mt-8 text-lg font-light italic leading-relaxed"
              style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)' }}
            >
              Será que vocês conhecem toda a história de vocês?
            </p>

            <p className="mt-5 text-sm leading-relaxed" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              Esta jornada foi criada para revelar o que há de mais único e verdadeiro
              na história que vocês construíram juntos.
            </p>

            <div className="mt-6 p-5 rounded-2xl text-left" style={{ background: '#fff', border: '1px solid var(--border)' }}>
              <p className="text-xs font-medium uppercase tracking-widest mb-3" style={{ color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}>
                O que esperar
              </p>
              <ul className="space-y-2 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                {[
                  '5 Traços narrativos sobre a história de vocês',
                  '13 perguntas abertas — sem resposta certa ou errada',
                  'Duração estimada: 20 a 40 minutos',
                  'Podem responder juntos ou separadamente',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span style={{ color: 'var(--gold)' }}>✦</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={`/jornada/${token}/formulario`}
              className="mt-8 inline-block w-full py-4 rounded-2xl text-sm font-medium transition-opacity hover:opacity-90"
              style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
            >
              Começar a Jornada →
            </Link>

            <p className="mt-4 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              Certifiquem-se de ter tempo e tranquilidade antes de começar.
            </p>
          </>
        )}
      </div>
    </main>
  )
}
