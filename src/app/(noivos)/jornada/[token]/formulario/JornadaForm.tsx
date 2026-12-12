'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'

// ─── Dados dos 5 Traços ───────────────────────────────────────────────────────

const TRACOS = [
  {
    numero: 1,
    titulo: 'As Origens da Nossa História',
    intro: 'Será que tudo começou exatamente onde vocês lembram?',
    perguntas: [
      {
        campo: 'traco1_q1',
        texto: 'Como os caminhos de vocês se encontraram? Contem como essa história começou.',
        placeholder: 'Contem com detalhes — onde estavam, o que aconteceu...',
      },
      {
        campo: 'traco1_q2',
        texto: 'Qual foi a primeira impressão que tiveram um do outro?',
        placeholder: 'O que sentiram, o que perceberam naquele primeiro momento...',
      },
      {
        campo: 'traco1_q3',
        texto: 'Em que momento vocês perceberam que essa história poderia ser diferente?',
        placeholder: 'Quando algo mudou, quando passaram a enxergar diferente...',
      },
    ],
  },
  {
    numero: 2,
    titulo: 'Os Alicerces da Nossa Relação',
    intro: 'O que realmente sustenta a caminhada de vocês quando os obstáculos se tornam mais desafiadores?',
    perguntas: [
      {
        campo: 'traco2_q1',
        texto: 'Qual sentimento faz o coração desta relação pulsar mais forte?',
        placeholder: 'O que está sempre presente, o que sustenta tudo...',
      },
      {
        campo: 'traco2_q2',
        texto: 'Qual valor vocês consideram inegociável na caminhada de vocês?',
        placeholder: 'O que não abre mão, o que nenhum capítulo poderia apagar...',
      },
      {
        campo: 'traco2_q3',
        texto: 'O que faz vocês continuarem se escolhendo ao longo do tempo?',
        placeholder: 'O que mantém a escolha viva, dia após dia...',
      },
    ],
  },
  {
    numero: 3,
    titulo: 'As Memórias que Nos Formaram',
    intro: 'Quais recordações ajudaram a transformar a história de vocês naquilo que ela é hoje?',
    perguntas: [
      {
        campo: 'traco3_q1',
        texto: 'Qual memória desta história vocês gostariam de reviver exatamente como aconteceu?',
        placeholder: 'Um momento que ficou gravado, que ainda é sentido...',
      },
      {
        campo: 'traco3_q2',
        texto: 'Qual acontecimento não pode ficar de fora quando alguém contar a história de vocês?',
        placeholder: 'O que é parte essencial, o que define quem vocês são juntos...',
      },
    ],
  },
  {
    numero: 4,
    titulo: 'Como Esta História Nos Transformou',
    intro: 'Quem vocês se tornaram por terem vivido esta história?',
    perguntas: [
      {
        campo: 'traco4_q1',
        texto: 'De que forma esta história ajudou vocês a crescer como pessoas?',
        placeholder: 'O que mudou em vocês, o que aprenderam com a própria relação...',
      },
      {
        campo: 'traco4_q2',
        texto: 'Qual foi o aprendizado mais bonito que esta história trouxe para vocês?',
        placeholder: 'O que carregam como tesouro, o que não saberiam sem esta história...',
      },
      {
        campo: 'traco4_q3',
        texto: 'Se esta história pudesse ser resumida em uma única frase, qual seria?',
        placeholder: 'A frase que captura o que há de mais verdadeiro entre vocês...',
      },
    ],
  },
  {
    numero: 5,
    titulo: 'A História que Ainda Queremos Escrever',
    intro: 'O que merece continuar existindo mesmo quando os próximos capítulos ainda não foram escritos?',
    perguntas: [
      {
        campo: 'traco5_q1',
        texto: 'Quando vocês imaginam os próximos capítulos desta história, o que mais desejam construir juntos?',
        placeholder: 'O que ainda sonham, o que ainda querem viver...',
      },
      {
        campo: 'traco5_q2',
        texto: 'O que vocês gostariam que permanecesse exatamente igual, independentemente dos anos que ainda virão?',
        placeholder: 'O que é tão verdadeiro que não deve mudar...',
      },
      {
        campo: 'traco5_q3',
        texto: 'Se algum capítulo desta história não sair como planejado, qual fio de ouro vocês gostariam que nunca fosse perdido entre vocês?',
        placeholder: 'O que é inegociável, o que deve sobreviver a qualquer capítulo difícil...',
      },
      {
        campo: 'traco5_q4',
        texto: 'Qual é a principal marca que vocês querem que a história de vocês deixe no mundo?',
        placeholder: 'O legado, o que ficará, o que outros sentirão ao conhecer a história de vocês...',
      },
    ],
  },
]

type Respostas = Record<string, string>

// ─── Componente principal ─────────────────────────────────────────────────────

interface JornadaFormProps {
  coupleId: string
  token: string
  partner1: string
  partner2: string
}

export function JornadaForm({ coupleId, token, partner1, partner2 }: JornadaFormProps) {
  const router = useRouter()
  const [step, setStep] = useState(0) // 0..4 = traços; 5 = enviando
  const [respostas, setRespostas] = useState<Respostas>({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const traco = TRACOS[step]
  const totalSteps = TRACOS.length
  const progresso = ((step + 1) / totalSteps) * 100

  const updateResposta = useCallback((campo: string, valor: string) => {
    setRespostas(prev => ({ ...prev, [campo]: valor }))
  }, [])

  function stepCompleto() {
    return traco.perguntas.every(p => (respostas[p.campo] ?? '').trim().length > 0)
  }

  async function avancar() {
    if (!stepCompleto()) return
    if (step < totalSteps - 1) {
      setStep(s => s + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    // Último traço — envia
    await enviar()
  }

  async function enviar() {
    setSubmitting(true)
    setError('')

    try {
      const res = await fetch(`/api/jornada/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coupleId, respostas }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao enviar respostas.')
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
          Registrando a jornada de vocês...
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">

      {/* Barra de progresso fixa no topo */}
      <div className="fixed top-0 left-0 right-0 z-50" style={{ background: 'var(--cream)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span style={{ color: 'var(--gold)' }}>✦</span>
            <span className="text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              {partner1} & {partner2}
            </span>
          </div>
          <span className="text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Traço {step + 1} de {totalSteps}
          </span>
        </div>
        <div style={{ background: 'var(--border)', height: '2px' }}>
          <div
            style={{
              width: `${progresso}%`,
              height: '2px',
              background: 'var(--gold)',
              transition: 'width 0.5s ease',
            }}
          />
        </div>
      </div>

      {/* Conteúdo */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-6 pt-28 pb-24">

        {/* Cabeçalho do Traço */}
        <div className="mb-10">
          <p
            className="text-xs tracking-widest uppercase mb-3"
            style={{ color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}
          >
            Traço {traco.numero} de {totalSteps}
          </p>
          <h2
            className="text-3xl sm:text-4xl font-light leading-tight mb-5"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            {traco.titulo}
          </h2>
          <p
            className="text-base italic leading-relaxed"
            style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)' }}
          >
            {traco.intro}
          </p>
          <div className="mt-6" style={{ height: '1px', background: 'var(--border)' }} />
        </div>

        {/* Perguntas */}
        <div className="space-y-10">
          {traco.perguntas.map((pergunta, idx) => (
            <div key={pergunta.campo}>
              <label
                className="block text-base font-light leading-relaxed mb-3"
                style={{ fontFamily: 'var(--font-serif)', color: 'var(--foreground)' }}
              >
                <span style={{ color: 'var(--gold)', marginRight: '8px' }}>{idx + 1}.</span>
                {pergunta.texto}
              </label>
              <textarea
                value={respostas[pergunta.campo] ?? ''}
                onChange={e => updateResposta(pergunta.campo, e.target.value)}
                rows={5}
                placeholder={pergunta.placeholder}
                className="w-full px-5 py-4 rounded-2xl text-sm leading-relaxed resize-none outline-none transition-all"
                style={{
                  background: '#fff',
                  border: `1px solid ${(respostas[pergunta.campo] ?? '').trim() ? 'var(--gold-light)' : 'var(--border)'}`,
                  color: 'var(--foreground)',
                  fontFamily: 'var(--font-sans)',
                }}
              />
            </div>
          ))}
        </div>

        {error && (
          <p className="mt-6 text-sm text-red-600" style={{ fontFamily: 'var(--font-sans)' }}>{error}</p>
        )}
      </main>

      {/* Rodapé fixo com botões de navegação */}
      <div
        className="fixed bottom-0 left-0 right-0 px-6 py-5"
        style={{ background: 'var(--cream)', borderTop: '1px solid var(--border)' }}
      >
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          {step > 0 ? (
            <button
              onClick={() => { setStep(s => s - 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
              className="px-6 py-3 rounded-xl text-sm"
              style={{ border: '1px solid var(--border)', color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}
            >
              ← Voltar
            </button>
          ) : (
            <div />
          )}

          <button
            onClick={avancar}
            disabled={!stepCompleto()}
            className="flex-1 sm:flex-none sm:min-w-[200px] py-3.5 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: stepCompleto() ? 'var(--gold)' : 'var(--gold-light)',
              color: '#fff',
              fontFamily: 'var(--font-sans)',
            }}
          >
            {step === totalSteps - 1 ? 'Enviar Jornada ✦' : `Próximo Traço →`}
          </button>
        </div>
      </div>
    </div>
  )
}
