interface FeedbackDnaProps {
  feedback: {
    autenticidade: number | null
    trecho_reconhecimento: string | null
    percebeu_algo_novo: string | null
    principal_descoberta: string | null
    como_se_sentem: string | null
    submitted_at: string
  }
}

const AUTENTICIDADE_LABELS: Record<number, string> = {
  1: 'Pouco — Não nos representou muito',
  2: 'Razoável — Capturou algumas partes',
  3: 'Bem — Reconhecemos nossa história',
  4: 'Muito — Foi muito fiel a nós',
  5: 'Completamente — É exatamente quem somos',
}

export function FeedbackDna({ feedback }: FeedbackDnaProps) {
  const itens = [
    {
      pergunta: 'Trecho de reconhecimento',
      resposta: feedback.trecho_reconhecimento,
    },
    {
      pergunta: 'Percebeu algo novo?',
      resposta: feedback.percebeu_algo_novo,
    },
    {
      pergunta: 'Principal descoberta',
      resposta: feedback.principal_descoberta,
    },
    {
      pergunta: 'Como se sentem após a leitura',
      resposta: feedback.como_se_sentem,
    },
  ]

  return (
    <div>
      {/* Autenticidade em destaque */}
      {feedback.autenticidade && (
        <div
          className="p-4 rounded-xl mb-6"
          style={{ background: 'var(--cream)' }}
        >
          <p className="text-xs mb-1" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Autenticidade percebida
          </p>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-lg font-light shrink-0"
              style={{
                background: 'var(--gold)',
                color: '#fff',
                fontFamily: 'var(--font-serif)',
              }}
            >
              {feedback.autenticidade}
            </div>
            <p className="text-sm" style={{ fontFamily: 'var(--font-sans)' }}>
              {AUTENTICIDADE_LABELS[feedback.autenticidade]}
            </p>
          </div>
        </div>
      )}

      {/* Respostas abertas */}
      <div className="space-y-5">
        {itens.map(item => item.resposta && (
          <div key={item.pergunta}>
            <p className="text-xs mb-1.5" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              {item.pergunta}
            </p>
            <p
              className="text-sm leading-relaxed p-4 rounded-xl"
              style={{
                fontFamily: 'var(--font-sans)',
                background: 'var(--cream)',
                borderLeft: '3px solid var(--gold-light)',
              }}
            >
              {item.resposta}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-6 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
        Enviado em{' '}
        {new Date(feedback.submitted_at).toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })}
      </p>
    </div>
  )
}
