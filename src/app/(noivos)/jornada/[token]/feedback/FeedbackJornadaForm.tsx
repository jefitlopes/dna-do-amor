'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

// ─── Tipos ───────────────────────────────────────────────────────────────────

type Respostas = Record<string, string | number>

// ─── Componentes de input reutilizáveis ──────────────────────────────────────

function RadioGroup({
  campo,
  opcoes,
  valor,
  onChange,
}: {
  campo: string
  opcoes: string[]
  valor: string
  onChange: (campo: string, v: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {opcoes.map(opcao => {
        const ativo = valor === opcao
        return (
          <button
            key={opcao}
            type="button"
            onClick={() => onChange(campo, opcao)}
            className="px-4 py-2.5 rounded-xl text-sm transition-all"
            style={{
              background: ativo ? 'var(--gold)' : '#fff',
              color: ativo ? '#fff' : 'var(--muted)',
              border: `1px solid ${ativo ? 'var(--gold)' : 'var(--border)'}`,
              fontFamily: 'var(--font-sans)',
            }}
          >
            {opcao}
          </button>
        )
      })}
    </div>
  )
}

function EscalaEstrelas({
  campo,
  valor,
  onChange,
  labels,
}: {
  campo: string
  valor: number
  onChange: (campo: string, v: number) => void
  labels: [string, string]
}) {
  return (
    <div>
      <div className="flex gap-2 mb-2">
        {[1, 2, 3, 4, 5].map(n => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(campo, n)}
            className="text-2xl transition-all hover:scale-110"
            style={{ color: n <= valor ? 'var(--gold)' : 'var(--border)' }}
          >
            ★
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
        <span>{labels[0]}</span>
        <span>{labels[1]}</span>
      </div>
    </div>
  )
}

function TextArea({
  campo,
  valor,
  onChange,
  placeholder,
}: {
  campo: string
  valor: string
  onChange: (campo: string, v: string) => void
  placeholder: string
}) {
  return (
    <textarea
      value={valor}
      onChange={e => onChange(campo, e.target.value)}
      rows={4}
      placeholder={placeholder}
      className="w-full px-5 py-4 rounded-2xl text-sm leading-relaxed resize-none outline-none transition-all"
      style={{
        background: '#fff',
        border: `1px solid ${valor.trim() ? 'var(--gold-light)' : 'var(--border)'}`,
        color: 'var(--foreground)',
        fontFamily: 'var(--font-sans)',
      }}
    />
  )
}

// ─── Dados das perguntas ──────────────────────────────────────────────────────

const TRACAS_NOMES = [
  'Traço 1 — As Origens da Nossa História',
  'Traço 2 — Os Alicerces da Nossa Relação',
  'Traço 3 — As Memórias que Nos Formaram',
  'Traço 4 — Como Esta História Nos Transformou',
  'Traço 5 — A História que Ainda Queremos Escrever',
]

// ─── Formulário principal ─────────────────────────────────────────────────────

interface FeedbackJornadaFormProps {
  coupleId: string
  token: string
  partner1: string
  partner2: string
}

export function FeedbackJornadaForm({ coupleId, token, partner1, partner2 }: FeedbackJornadaFormProps) {
  const router = useRouter()
  const [respostas, setRespostas] = useState<Respostas>({
    avaliacao_experiencia: 0,
    ajudou_enxergar: 0,
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function update(campo: string, valor: string | number) {
    setRespostas(prev => ({ ...prev, [campo]: valor }))
  }

  function str(campo: string) { return (respostas[campo] as string) ?? '' }
  function num(campo: string) { return (respostas[campo] as number) ?? 0 }

  function podeSalvar() {
    return (
      str('responderam_juntos') &&
      str('tempo_conclusao') &&
      str('traco_mais_reflexao') &&
      str('pareceu_cansativo') &&
      num('avaliacao_experiencia') > 0 &&
      num('ajudou_enxergar') > 0
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const res = await fetch(`/api/jornada/${token}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coupleId, respostas }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao enviar feedback.')
      }

      router.push(`/jornada/${token}/obrigado`)
    } catch (e: any) {
      setError(e.message)
      setSubmitting(false)
    }
  }

  if (submitting) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6">
        <span className="text-4xl animate-pulse" style={{ color: 'var(--gold)' }}>✦</span>
        <p className="mt-4 text-lg font-light" style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)' }}>
          Salvando o feedback de vocês...
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen">

      {/* Cabeçalho fixo */}
      <div
        className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
        style={{ background: 'var(--cream)', borderBottom: '1px solid var(--border)' }}
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span style={{ color: 'var(--gold)' }}>✦</span>
            <span className="text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              {partner1} & {partner2}
            </span>
          </div>
          <span className="text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Feedback da Jornada
          </span>
        </div>
      </div>

      {/* Conteúdo */}
      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto px-6 pt-24 pb-32">

        {/* Introdução */}
        <div className="mb-10">
          <p className="text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}>
            Feedback da Jornada
          </p>
          <h2 className="text-3xl font-light leading-tight mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
            Como foi a experiência de vocês?
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Suas respostas ajudam a aprimorar a jornada para outros casais.
            Não há resposta certa ou errada — só a experiência de vocês.
          </p>
          <div className="mt-6" style={{ height: '1px', background: 'var(--border)' }} />
        </div>

        <div className="space-y-10">

          {/* P1 — Responderam juntos? */}
          <div>
            <label className="block text-base font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '8px' }}>1.</span>
              Vocês responderam a jornada juntos?
            </label>
            <RadioGroup
              campo="responderam_juntos"
              opcoes={['Sim, juntos', 'Em parte juntos', 'Separadamente']}
              valor={str('responderam_juntos')}
              onChange={update}
            />
          </div>

          {/* P2 — Quanto tempo? */}
          <div>
            <label className="block text-base font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '8px' }}>2.</span>
              Quanto tempo levaram para concluir?
            </label>
            <RadioGroup
              campo="tempo_conclusao"
              opcoes={['Menos de 15 min', '15 a 30 min', '30 a 45 min', '45 a 60 min', 'Mais de 1 hora']}
              valor={str('tempo_conclusao')}
              onChange={update}
            />
          </div>

          {/* P3 — Qual Traço mais reflexão? */}
          <div>
            <label className="block text-base font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '8px' }}>3.</span>
              Qual Traço mais despertou reflexão em vocês?
            </label>
            <div className="space-y-2">
              {TRACAS_NOMES.map(nome => {
                const ativo = str('traco_mais_reflexao') === nome
                return (
                  <button
                    key={nome}
                    type="button"
                    onClick={() => update('traco_mais_reflexao', nome)}
                    className="w-full text-left px-4 py-3 rounded-xl text-sm transition-all"
                    style={{
                      background: ativo ? 'var(--gold)' : '#fff',
                      color: ativo ? '#fff' : 'var(--muted)',
                      border: `1px solid ${ativo ? 'var(--gold)' : 'var(--border)'}`,
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    {nome}
                  </button>
                )
              })}
            </div>
          </div>

          {/* P4 — Qual pergunta mais marcou? (opcional) */}
          <div>
            <label className="block text-base font-light mb-2" style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '8px' }}>4.</span>
              Qual pergunta mais marcou vocês?
              <span className="ml-2 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>(opcional)</span>
            </label>
            <TextArea
              campo="pergunta_marcante"
              valor={str('pergunta_marcante')}
              onChange={update}
              placeholder="Qual pergunta fez vocês pausarem, pensarem mais, ou sentirem algo diferente..."
            />
          </div>

          {/* P5 — Alguma pergunta confusa? (opcional) */}
          <div>
            <label className="block text-base font-light mb-2" style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '8px' }}>5.</span>
              Alguma pergunta gerou dificuldade ou ficou confusa?
              <span className="ml-2 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>(opcional)</span>
            </label>
            <TextArea
              campo="dificuldade"
              valor={str('dificuldade')}
              onChange={update}
              placeholder="Se alguma pergunta foi difícil de entender ou de responder, nos conte..."
            />
          </div>

          {/* P6 — Pareceu cansativo? */}
          <div>
            <label className="block text-base font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '8px' }}>6.</span>
              Em algum momento a jornada pareceu cansativa?
            </label>
            <RadioGroup
              campo="pareceu_cansativo"
              opcoes={['Não, foi tranquila', 'Um pouco', 'Sim, foi longa']}
              valor={str('pareceu_cansativo')}
              onChange={update}
            />
          </div>

          {/* Divisor */}
          <div style={{ height: '1px', background: 'var(--border)' }} />

          {/* P7 — Avaliação da experiência (1-5) */}
          <div>
            <label className="block text-base font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '8px' }}>7.</span>
              Como avaliam a experiência da jornada?
            </label>
            <EscalaEstrelas
              campo="avaliacao_experiencia"
              valor={num('avaliacao_experiencia')}
              onChange={update}
              labels={['Muito fraca', 'Excelente']}
            />
          </div>

          {/* P8 — Ajudou a enxergar diferente? (1-5) */}
          <div>
            <label className="block text-base font-light mb-4" style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '8px' }}>8.</span>
              Em que medida a jornada ajudou vocês a enxergar a própria história de forma diferente?
            </label>
            <EscalaEstrelas
              campo="ajudou_enxergar"
              valor={num('ajudou_enxergar')}
              onChange={update}
              labels={['Nada', 'Muito']}
            />
          </div>

          {/* P9 — O que mais gostaram? (opcional) */}
          <div>
            <label className="block text-base font-light mb-2" style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '8px' }}>9.</span>
              O que mais gostaram na jornada?
              <span className="ml-2 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>(opcional)</span>
            </label>
            <TextArea
              campo="o_que_gostaram"
              valor={str('o_que_gostaram')}
              onChange={update}
              placeholder="O que valeu a pena, o que foi mais significativo para vocês..."
            />
          </div>

          {/* P10 — O que melhorar? (opcional) */}
          <div>
            <label className="block text-base font-light mb-2" style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '8px' }}>10.</span>
              O que poderíamos melhorar?
              <span className="ml-2 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>(opcional)</span>
            </label>
            <TextArea
              campo="o_que_melhorar"
              valor={str('o_que_melhorar')}
              onChange={update}
              placeholder="Sugestões, críticas, o que poderia ser diferente..."
            />
          </div>

          {error && (
            <p className="text-sm text-red-600" style={{ fontFamily: 'var(--font-sans)' }}>{error}</p>
          )}

        </div>
      </form>

      {/* Rodapé fixo */}
      <div
        className="fixed bottom-0 left-0 right-0 px-6 py-5"
        style={{ background: 'var(--cream)', borderTop: '1px solid var(--border)' }}
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          <p className="text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            {podeSalvar() ? 'Tudo pronto para enviar.' : 'Preencha as perguntas obrigatórias.'}
          </p>
          <button
            type="submit"
            form="feedback-form"
            disabled={!podeSalvar()}
            onClick={handleSubmit as any}
            className="px-8 py-3.5 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: podeSalvar() ? 'var(--gold)' : 'var(--gold-light)',
              color: '#fff',
              fontFamily: 'var(--font-sans)',
            }}
          >
            Enviar Feedback ✦
          </button>
        </div>
      </div>
    </div>
  )
}
