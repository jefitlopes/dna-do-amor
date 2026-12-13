export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { getStatusLabel, getStatusColor, formatDate } from '@/lib/utils'
import Link from 'next/link'
import { CopyLinkButton } from './CopyLinkButton'
import { FeedbackJornada } from './FeedbackJornada'
import { FeedbackDna } from './FeedbackDna'

export default async function CasalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: casal } = await supabase
    .from('couples')
    .select('*')
    .eq('id', id)
    .eq('celebrant_id', user!.id)
    .single()

  if (!casal) notFound()

  const [
    { data: jornada },
    { data: analise },
    { data: feedbackJornada },
    { data: feedbackDna },
  ] = await Promise.all([
    supabase.from('jornada_responses').select('*').eq('couple_id', id).single(),
    supabase.from('dna_analyses').select('*').eq('couple_id', id).single(),
    supabase.from('feedback_jornada_responses').select('*').eq('couple_id', id).single(),
    supabase.from('feedback_dna_responses').select('*').eq('couple_id', id).single(),
  ])

  const jornadaUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/jornada/${casal.access_token}`

  return (
    <div className="max-w-3xl">
      {/* Cabeçalho */}
      <div className="mb-8">
        <Link href="/painel/casais" className="text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          ← Meus Casais
        </Link>
        <div className="mt-3 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
              {casal.partner1_name} & {casal.partner2_name}
            </h1>
            <div className="mt-2 flex items-center gap-3">
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(casal.status)}`}
                style={{ fontFamily: 'var(--font-sans)' }}
              >
                {getStatusLabel(casal.status)}
              </span>
              {casal.wedding_date && (
                <span className="text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                  Casamento: {formatDate(casal.wedding_date)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Link da Jornada */}
      <div className="rounded-2xl p-6 mb-6" style={{ background: '#fff', border: '1px solid var(--border)' }}>
        <h2 className="text-lg font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>Link da Jornada</h2>
        <p className="text-sm mb-3" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          Envie este link para os noivos responderem o formulário:
        </p>
        <div className="flex items-center gap-3">
          <code
            className="flex-1 px-4 py-3 rounded-xl text-xs break-all"
            style={{ background: 'var(--cream)', color: 'var(--muted)', fontFamily: 'monospace' }}
          >
            {jornadaUrl}
          </code>
          <CopyLinkButton url={jornadaUrl} />
        </div>
      </div>

      {/* Jornada + Análise */}
      <div className="rounded-2xl p-6 mb-6" style={{ background: '#fff', border: '1px solid var(--border)' }}>
        <h2 className="text-lg font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>Jornada DNA</h2>
        {jornada ? (
          <div>
            <div className="flex items-center gap-2 mb-5">
              <span className="text-green-600 text-sm">✓</span>
              <span className="text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                Formulário respondido em {formatDate(jornada.submitted_at)}
              </span>
            </div>
            {analise ? (
              <div className="flex items-center gap-4">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(analise.status)}`}>
                  Análise: {getStatusLabel(analise.status)}
                </span>
                <Link
                  href={`/painel/casais/${id}/analise`}
                  className="text-sm"
                  style={{ color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}
                >
                  {analise.status === 'rascunho' ? 'Revisar →' : 'Ver análise →'}
                </Link>
              </div>
            ) : (
              <Link
                href={`/painel/casais/${id}/analise`}
                className="inline-block px-5 py-2.5 rounded-xl text-sm font-medium"
                style={{ background: 'var(--gold)', color: '#fff', fontFamily: 'var(--font-sans)' }}
              >
                ✦ Gerar Análise DNA
              </Link>
            )}
          </div>
        ) : (
          <p className="text-sm" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Aguardando resposta dos noivos.
          </p>
        )}
      </div>

      {/* Feedback da Jornada */}
      {feedbackJornada && (
        <div className="rounded-2xl p-6 mb-6" style={{ background: '#fff', border: '1px solid var(--border)' }}>
          <h2 className="text-lg font-light mb-5" style={{ fontFamily: 'var(--font-serif)' }}>
            Feedback da Jornada
          </h2>
          <FeedbackJornada feedback={feedbackJornada as any} />
        </div>
      )}

      {/* Feedback do DNA */}
      {feedbackDna && (
        <div className="rounded-2xl p-6 mb-6" style={{ background: '#fff', border: '1px solid var(--border)' }}>
          <h2 className="text-lg font-light mb-5" style={{ fontFamily: 'var(--font-serif)' }}>
            Feedback após a Leitura do DNA
          </h2>
          <FeedbackDna feedback={feedbackDna as any} />
        </div>
      )}

      {/* Dados do casal */}
      <div className="rounded-2xl p-6" style={{ background: '#fff', border: '1px solid var(--border)' }}>
        <h2 className="text-lg font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>Dados do Casal</h2>
        <div className="grid grid-cols-2 gap-4 text-sm" style={{ fontFamily: 'var(--font-sans)' }}>
          {[
            { label: 'Parceiro(a) 1', value: casal.partner1_name },
            { label: 'Parceiro(a) 2', value: casal.partner2_name },
            { label: 'Email 1', value: casal.partner1_email ?? '—' },
            { label: 'Email 2', value: casal.partner2_email ?? '—' },
            { label: 'Data do casamento', value: formatDate(casal.wedding_date) },
            { label: 'Cadastrado em', value: formatDate(casal.created_at) },
          ].map(item => (
            <div key={item.label}>
              <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>{item.label}</p>
              <p>{item.value}</p>
            </div>
          ))}
        </div>
        {casal.notes && (
          <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border)' }}>
            <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>Notas</p>
            <p className="text-sm">{casal.notes}</p>
          </div>
        )}
      </div>
    </div>
  )
}
