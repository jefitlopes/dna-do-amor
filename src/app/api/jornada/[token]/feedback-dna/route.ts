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

    // Valida token + casal
    const { data: casal, error: coupleError } = await supabase
      .from('couples')
      .select('id, status')
      .eq('id', coupleId)
      .eq('access_token', token)
      .single()

    if (coupleError || !casal) {
      return NextResponse.json({ error: 'Casal não encontrado.' }, { status: 404 })
    }

    // Idempotência
    const { data: existente } = await supabase
      .from('feedback_dna_responses')
      .select('id')
      .eq('couple_id', coupleId)
      .single()

    if (existente) {
      return NextResponse.json({ error: 'Feedback já registrado.' }, { status: 409 })
    }

    const { error: insertError } = await supabase
      .from('feedback_dna_responses')
      .insert({
        couple_id: coupleId,
        autenticidade: respostas.autenticidade ?? null,
        trecho_reconhecimento: respostas.trecho_reconhecimento || null,
        percebeu_algo_novo: respostas.percebeu_algo_novo || null,
        principal_descoberta: respostas.principal_descoberta || null,
        como_se_sentem: respostas.como_se_sentem || null,
      })

    if (insertError) {
      console.error('Erro ao inserir feedback DNA:', insertError)
      return NextResponse.json({ error: 'Erro ao salvar feedback.' }, { status: 500 })
    }

    // Atualiza status do casal para encerrado
    await supabase
      .from('couples')
      .update({ status: 'relatorio_entregue' })
      .eq('id', coupleId)

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Erro na API feedback-dna:', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
