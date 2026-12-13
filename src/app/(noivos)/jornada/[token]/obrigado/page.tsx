export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export default async function ObrigadoPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  const supabase = await createClient()

  const { data: casal } = await supabase
    .from('couples')
    .select('partner1_name, partner2_name, id')
    .eq('access_token', token)
    .single()

  if (!casal) notFound()

  // Verifica se feedback da jornada já foi enviado
  const { data: feedbackExistente } = await supabase
    .from('feedback_jornada_responses')
    .select('id')
    .eq('couple_id', casal.id)
    .single()

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center py-16">
      <div className="max-w-lg">

        <span className="text-5xl" style={{ color: 'var(--gold)' }}>✦</span>

        <h1
          className="mt-8 text-4xl sm:text-5xl font-light leading-tight"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          A jornada de{' '}
          <span style={{ color: 'var(--gold)' }}>{casal.partner1_name}</span>
          {' & '}
          <span style={{ color: 'var(--gold)' }}>{casal.partner2_name}</span>
          {' '}foi registrada.
        </h1>

        <div className="mt-6 w-12 mx-auto" style={{ height: '1px', background: 'var(--gold-light)' }} />

        <p
          className="mt-8 text-lg font-light italic leading-relaxed"
          style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)' }}
        >
          O que vocês compartilharam aqui não são apenas respostas.
          São os traços de uma história única.
        </p>

        <p className="mt-5 text-sm leading-relaxed" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          Agora o celebrante de vocês irá analisar cada palavra com cuidado
          e construir o DNA do Amor da história de vocês.
        </p>

        {/* Próximos passos */}
        <div
          className="mt-8 p-6 rounded-2xl text-left"
          style={{ background: '#fff', border: '1px solid var(--border)' }}
        >
          <p
            className="text-xs tracking-widest uppercase mb-3"
            style={{ color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}
          >
            O que acontece agora
          </p>
          <ul className="space-y-3 text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            {[
              'Seu celebrante receberá as respostas de vocês',
              'A análise DNA do Amor será preparada com base na metodologia',
              'Vocês receberão acesso ao relatório em breve',
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="text-xs font-medium mt-0.5 shrink-0" style={{ color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}>
                  0{i + 1}
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Convite ao feedback */}
        {!feedbackExistente && (
          <div
            className="mt-6 p-6 rounded-2xl text-left"
            style={{ background: 'var(--cream-dark)', border: '1px solid var(--border)' }}
          >
            <p className="text-sm font-medium mb-2" style={{ fontFamily: 'var(--font-serif)' }}>
              Antes de ir — mais um momento.
            </p>
            <p className="text-sm mb-4" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              Gostaríamos muito de saber como foi a experiência de vocês.
              São apenas algumas perguntas rápidas — leva menos de 5 minutos.
            </p>
            <Link
              href={`/jornada/${token}/feedback`}
              className="inline-block px-6 py-3 rounded-xl text-sm font-medium"
              style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
            >
              Compartilhar a experiência →
            </Link>
          </div>
        )}

        {feedbackExistente && (
          <p className="mt-8 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Obrigado por compartilhar a experiência de vocês. ✦
          </p>
        )}

        <p className="mt-6 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          {feedbackExistente ? 'Podem fechar esta página com tranquilidade.' : 'Podem fechar esta página a qualquer momento.'}
        </p>
      </div>
    </main>
  )
}
