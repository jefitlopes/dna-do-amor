interface FeedbackJornadaProps {
  feedback: {
    responderam_juntos: string | null
    tempo_conclusao: string | null
    traco_mais_reflexao: string | null
    pergunta_marcante: string | null
    dificuldade: string | null
    pareceu_cansativo: string | null
    avaliacao_experiencia: number | null
    ajudou_enxergar: number | null
    o_que_gostaram: string | null
    o_que_melhorar: string | null
    submitted_at: string
  }
}

export function FeedbackJornada({ feedback }: FeedbackJornadaProps) {
  function Estrelas({ valor }: { valor: number | null }) {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(n => (
          <span key={n} style={{ color: n <= (valor ?? 0) ? 'var(--gold)' : 'var(--border)' }}>★</span>
        ))}
        <span className="ml-2 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
          {valor}/5
        </span>
      </div>
    )
  }

  const itens = [
    { label: 'Responderam juntos?', valor: feedback.responderam_juntos },
    { label: 'Tempo de conclusão', valor: feedback.tempo_conclusao },
    { label: 'Traço que mais despertou reflexão', valor: feedback.traco_mais_reflexao },
    { label: 'Pareceu cansativa?', valor: feedback.pareceu_cansativo },
    { label: 'Pergunta mais marcante', valor: feedback.pergunta_marcante },
    { label: 'Dificuldade ou confusão', valor: feedback.dificuldade },
    { label: 'O que mais gostaram', valor: feedback.o_que_gostaram },
    { label: 'O que melhorar', valor: feedback.o_que_melhorar },
  ]

  return (
    <div>
      {/* Escalas */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="p-4 rounded-xl" style={{ background: 'var(--cream)' }}>
          <p className="text-xs mb-2" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Avaliação da experiência
          </p>
          <Estrelas valor={feedback.avaliacao_experiencia} />
        </div>
        <div className="p-4 rounded-xl" style={{ background: 'var(--cream)' }}>
          <p className="text-xs mb-2" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
            Ajudou a enxergar a história diferente?
          </p>
          <Estrelas valor={feedback.ajudou_enxergar} />
        </div>
      </div>

      {/* Respostas */}
      <div className="space-y-4">
        {itens.map(item => item.valor && (
          <div key={item.label}>
            <p className="text-xs mb-1" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
              {item.label}
            </p>
            <p className="text-sm" style={{ fontFamily: 'var(--font-sans)' }}>{item.valor}</p>
          </div>
        ))}
      </div>

      <p className="mt-6 text-xs" style={{ color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>
        Enviado em {new Date(feedback.submitted_at).toLocaleDateString('pt-BR', {
          day: '2-digit', month: '2-digit', year: 'numeric',
          hour: '2-digit', minute: '2-digit'
        })}
      </p>
    </div>
  )
}
