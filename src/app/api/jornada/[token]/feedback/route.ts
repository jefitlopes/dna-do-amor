import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

function getAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params

  try {
    const body = await request.json()
    const { coupleId, respostas } = body

    if (!coupleId || !respostas) {
      return NextResponse.json({ error: 'Dados incompletos.' }, { status: 400 })
    }

    const supabase = getAdminClient()

    // Valida que o token corresponde ao casal
    const { data: casal, error: coupleError } = await supabase
      .from('couples')
      .select('id')
      .eq('id', coupleId)
      .eq('access_token', token)
      .single()

    if (coupleError || !casal) {
      return NextResponse.json({ error: 'Casal não encontrado.' }, { status: 404 })
    }

    // Verifica se já existe feedback
    const { data: existente } = await supabase
      .from('feedback_jornada_responses')
      .select('id')
      .eq('couple_id', coupleId)
      .single()

    if (existente) {
      return NextResponse.json({ error: 'Feedback já registrado.' }, { status: 409 })
    }

    const { error: insertError } = await supabase
      .from('feedback_jornada_responses')
      .insert({
        couple_id: coupleId,
        responderam_juntos: respostas.responderam_juntos ?? null,
        tempo_conclusao: respostas.tempo_conclusao ?? null,
        traco_mais_reflexao: respostas.traco_mais_reflexao ?? null,
        pergunta_marcante: respostas.pergunta_marcante || null,
        dificuldade: respostas.dificuldade || null,
        pareceu_cansativo: respostas.pareceu_cansativo ?? null,
        avaliacao_experiencia: respostas.avaliacao_experiencia ?? null,
        ajudou_enxergar: respostas.ajudou_enxergar ?? null,
        o_que_gostaram: respostas.o_que_gostaram || null,
        o_que_melhorar: respostas.o_que_melhorar || null,
      })

    if (insertError) {
      console.error('Erro ao inserir feedback:', insertError)
      return NextResponse.json({ error: 'Erro ao salvar feedback.' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Erro na API feedback:', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
