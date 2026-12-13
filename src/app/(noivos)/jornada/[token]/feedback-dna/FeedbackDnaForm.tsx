'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  coupleId: string
  token: string
  partner1: string
  partner2: string
}

type Respostas = {
  autenticidade: number
  trecho_reconhecimento: string
  percebeu_algo_novo: string
  principal_descoberta: string
  como_se_sentem: string
}

function EscalaAutenticidade({
  valor,
  onChange,
}: {
  valor: number
  onChange: (v: number) => void
}) {
  const opcoes = [
    { v: 1, label: 'Pouco', desc: 'Não nos representou muito' },
    { v: 2, label: 'Razoável', desc: 'Capturou algumas partes' },
    { v: 3, label: 'Bem', desc: 'Reconhecemos nossa história' },
    { v: 4, label: 'Muito', desc: 'Foi muito fiel a nós' },
    { v: 5, label: 'Completamente', desc: 'É exatamente quem somos' },
  ]

  return (
    <div className="space-y-2">
      {opcoes.map(op => {
        const ativo = valor === op.v
        return (
          <button
            key={op.v}
            type="button"
            onClick={() => onChange(op.v)}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all text-left"
            style={{
              background: ativo ? 'var(--gold)' : '#fff',
              border: `1px solid ${ativo ? 'var(--gold)' : 'var(--border)'}`,
            }}
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium shrink-0"
              style={{
                background: ativo ? 'rgba(255,255,255,0.3)' : 'var(--cream)',
                color: ativo ? '#fff' : 'var(--gold)',
                fontFamily: 'var(--font-sans)',
              }}
            >
              {op.v}
            </div>
            <div>
              <p className="text-sm font-medium"
                style={{ color: ativo ? '#fff' : 'var(--foreground)', fontFamily: 'var(--font-sans)' }}>
                {op.label}
              </p>
              <p className="text-xs"
                style={{ color: ativo ? 'rgba(255,255,255,0.8)' : 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                {op.desc}
              </p>
            </div>
          </button>
        )
      })}
    </div>
  )
}

function RadioSimples({
  campo,
  opcoes,
  valor,
  onChange,
}: {
  campo: string
  opcoes: string[]
  valor: string
  onChange: (v: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {opcoes.map(op => {
        const ativo = valor === op
        return (
          <button
            key={op}
            type="button"
            onClick={() => onChange(op)}
            className="px-5 py-2.5 rounded-xl text-sm transition-all"
            style={{
              background: ativo ? 'var(--gold)' : '#fff',
              color: ativo ? '#fff' : 'var(--muted)',
              border: `1px solid ${ativo ? 'var(--gold)' : 'var(--border)'}`,
              fontFamily: 'var(--font-sans)',
            }}
          >
            {op}
          </button>
        )
      })}
    </div>
  )
}

function TextareaIntima({
  valor,
  onChange,
  placeholder,
  rows = 5,
}: {
  valor: string
  onChange: (v: string) => void
  placeholder: string
  rows?: number
}) {
  return (
    <textarea
      value={valor}
      onChange={e => onChange(e.target.value)}
      rows={rows}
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

export function FeedbackDnaForm({ coupleId, token, partner1, partner2 }: Props) {
  const router = useRouter()
  const [respostas, setRespostas] = useState<Respostas>({
    autenticidade: 0,
    trecho_reconhecimento: '',
    percebeu_algo_novo: '',
    principal_descoberta: '',
    como_se_sentem: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function update<K extends keyof Respostas>(campo: K, valor: Respostas[K]) {
    setRespostas(prev => ({ ...prev, [campo]: valor }))
  }

  function podeSalvar() {
    return (
      respostas.autenticidade > 0 &&
      respostas.percebeu_algo_novo !== '' &&
      respostas.como_se_sentem.trim().length > 0
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const res = await fetch(`/api/jornada/${token}/feedback-dna`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coupleId, respostas }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Erro ao enviar.')
      }

      router.refresh()
    } catch (e: any) {
      setError(e.message)
      setSubmitting(false)
    }
  }

  if (submitting) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6">
        <span className="text-4xl animate-pulse" style={{ color: 'var(--gold)' }}>✦</span>
        <p className="mt-4 text-lg font-light"
          style={{ fontFamily: 'var(--font-serif)', color: 'var(--muted)' }}>
          Registrando o que vocês sentiram...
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
            Após a Leitura
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto px-6 pt-24 pb-32">

        {/* Introdução */}
        <div className="mb-10">
          <span className="text-3xl" style={{ color: 'var(--gold)' }}>✦</span>
          <h2 className="mt-4 text-3xl font-light leading-tight"
            style={{ fontFamily: 'var(--font-serif)' }}>
            O que a leitura deixou em vocês?
          </h2>
          <p className="mt-3 text-sm leading-relaxed"
            style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Não há resposta certa. Apenas o que é verdadeiro para vocês agora.
          </p>
          <div className="mt-6" style={{ height: '1px', background: 'var(--border)' }} />
        </div>

        <div className="space-y-12">

          {/* P1 — Autenticidade */}
          <div>
            <label className="block text-xl font-light leading-snug mb-2"
              style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '10px', fontSize: '1rem' }}>01</span>
              Em que medida o DNA do Amor representou a história de vocês de forma autêntica?
            </label>
            <p className="text-xs mb-5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              Escolha o que melhor descreve a experiência de vocês.
            </p>
            <EscalaAutenticidade
              valor={respostas.autenticidade}
              onChange={v => update('autenticidade', v)}
            />
          </div>

          {/* P2 — Trecho de reconhecimento (opcional) */}
          <div>
            <label className="block text-xl font-light leading-snug mb-2"
              style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '10px', fontSize: '1rem' }}>02</span>
              Houve algum trecho da leitura em que vocês pensaram:
              <span className="italic" style={{ color: 'var(--muted)' }}> "Essa é exatamente a nossa história."</span>
              <span className="ml-2 text-xs not-italic" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                (opcional)
              </span>
            </label>
            <TextareaIntima
              valor={respostas.trecho_reconhecimento}
              onChange={v => update('trecho_reconhecimento', v)}
              placeholder="Qual parte mais os representou? Qual frase ficou?"
            />
          </div>

          {/* P3 — Percebeu algo novo */}
          <div>
            <label className="block text-xl font-light leading-snug mb-5"
              style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '10px', fontSize: '1rem' }}>03</span>
              O DNA do Amor ajudou vocês a perceber algo sobre a própria história que ainda não haviam percebido?
            </label>
            <RadioSimples
              campo="percebeu_algo_novo"
              opcoes={['Sim, claramente', 'Em parte', 'Não']}
              valor={respostas.percebeu_algo_novo}
              onChange={v => update('percebeu_algo_novo', v)}
            />
          </div>

          {/* P4 — Principal descoberta (opcional) */}
          <div>
            <label className="block text-xl font-light leading-snug mb-2"
              style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '10px', fontSize: '1rem' }}>04</span>
              Qual foi a principal descoberta ou reflexão que surgiu após a leitura?
              <span className="ml-2 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
                (opcional)
              </span>
            </label>
            <TextareaIntima
              valor={respostas.principal_descoberta}
              onChange={v => update('principal_descoberta', v)}
              placeholder="O que vocês enxergam agora que antes não conseguiam nomear..."
            />
          </div>

          {/* P5 — Como se sentem */}
          <div>
            <label className="block text-xl font-light leading-snug mb-2"
              style={{ fontFamily: 'var(--font-serif)' }}>
              <span style={{ color: 'var(--gold)', marginRight: '10px', fontSize: '1rem' }}>05</span>
              Após ler o DNA do Amor, como vocês se sentem em relação à história que construíram juntos?
            </label>
            <TextareaIntima
              valor={respostas.como_se_sentem}
              onChange={v => update('como_se_sentem', v)}
              placeholder="O que sentem agora, olhando para tudo que construíram..."
              rows={6}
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
            {podeSalvar()
              ? 'Obrigado por compartilhar. Prontos para encerrar.'
              : 'Responda as perguntas obrigatórias para concluir.'}
          </p>
          <button
            type="submit"
            form="feedback-dna-form"
            onClick={handleSubmit as any}
            disabled={!podeSalvar()}
            className="px-8 py-3.5 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              background: podeSalvar() ? 'var(--gold)' : 'var(--gold-light)',
              color: '#fff',
              fontFamily: 'var(--font-sans)',
            }}
          >
            Concluir Jornada ✦
          </button>
        </div>
      </div>
    </div>
  )
}
