import { createClient } from '@supabase/supabase-js'
import { NextRequest, NextResponse } from 'next/server'

// Usa service role para contornar RLS na inserção pública dos noivos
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

    // Valida que o token corresponde ao casal informado
    const { data: casal, error: coupleError } = await supabase
      .from('couples')
      .select('id, status')
      .eq('id', coupleId)
      .eq('access_token', token)
      .single()

    if (coupleError || !casal) {
      return NextResponse.json({ error: 'Casal não encontrado.' }, { status: 404 })
    }

    if (['formulario_respondido', 'analise_pendente', 'analise_pronta', 'relatorio_entregue'].includes(casal.status)) {
      return NextResponse.json({ error: 'Jornada já respondida.' }, { status: 409 })
    }

    // Insere respostas da Jornada
    const { error: insertError } = await supabase
      .from('jornada_responses')
      .insert({
        couple_id: coupleId,
        traco1_q1: respostas.traco1_q1 ?? null,
        traco1_q2: respostas.traco1_q2 ?? null,
        traco1_q3: respostas.traco1_q3 ?? null,
        traco2_q1: respostas.traco2_q1 ?? null,
        traco2_q2: respostas.traco2_q2 ?? null,
        traco2_q3: respostas.traco2_q3 ?? null,
        traco3_q1: respostas.traco3_q1 ?? null,
        traco3_q2: respostas.traco3_q2 ?? null,
        traco4_q1: respostas.traco4_q1 ?? null,
        traco4_q2: respostas.traco4_q2 ?? null,
        traco4_q3: respostas.traco4_q3 ?? null,
        traco5_q1: respostas.traco5_q1 ?? null,
        traco5_q2: respostas.traco5_q2 ?? null,
        traco5_q3: respostas.traco5_q3 ?? null,
        traco5_q4: respostas.traco5_q4 ?? null,
      })

    if (insertError) {
      console.error('Erro ao inserir respostas:', insertError)
      return NextResponse.json({ error: 'Erro ao salvar respostas.' }, { status: 500 })
    }

    // Atualiza status do casal
    await supabase
      .from('couples')
      .update({ status: 'formulario_respondido' })
      .eq('id', coupleId)

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Erro na API jornada:', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
