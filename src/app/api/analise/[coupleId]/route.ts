import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { generateDnaAnalysis } from '@/lib/ai/engine'
import { NextRequest, NextResponse } from 'next/server'

function getAdmin() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

// POST — gera nova análise
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ coupleId: string }> }
) {
  const { coupleId } = await params

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

    // Verifica que o celebrante é dono do casal
    const { data: casal } = await supabase
      .from('couples')
      .select('id, partner1_name, partner2_name, celebrant_id')
      .eq('id', coupleId)
      .eq('celebrant_id', user.id)
      .single()

    if (!casal) return NextResponse.json({ error: 'Casal não encontrado.' }, { status: 404 })

    // Busca respostas da jornada
    const { data: jornada } = await supabase
      .from('jornada_responses')
      .select('*')
      .eq('couple_id', coupleId)
      .single()

    if (!jornada) return NextResponse.json({ error: 'Jornada ainda não respondida.' }, { status: 400 })

    // Gera análise via IA
    const { analysis, usedFallback } = await generateDnaAnalysis(
      casal.partner1_name,
      casal.partner2_name,
      jornada
    )

    const admin = getAdmin()

    // Upsert na tabela dna_analyses
    const { data: saved, error: saveError } = await admin
      .from('dna_analyses')
      .upsert(
        {
          couple_id: coupleId,
          celebrant_id: user.id,
          status: 'rascunho',
          nome_dna: analysis.nome_dna,
          frase_essencial: analysis.frase_essencial,
          traco1_misterio: analysis.traco1_misterio,
          traco2_revelacao: analysis.traco2_revelacao,
          traco3_reconhecimento: analysis.traco3_reconhecimento,
          traco4_fio_de_ouro: analysis.traco4_fio_de_ouro,
          traco5_veredito: analysis.traco5_veredito,
          palavra_reconhecimento: analysis.palavra_reconhecimento,
          nome_fio_de_ouro: analysis.nome_fio_de_ouro,
          arquetipo_predominante: analysis.arquetipo_predominante,
          arquetipo_complementar: analysis.arquetipo_complementar,
          arquetipo_de_uniao: analysis.arquetipo_de_uniao,
          raw_ai_output: analysis,
        },
        { onConflict: 'couple_id' }
      )
      .select('id')
      .single()

    if (saveError) {
      console.error('Erro ao salvar análise:', saveError)
      return NextResponse.json({ error: 'Erro ao salvar análise.' }, { status: 500 })
    }

    // Atualiza status do casal
    await admin
      .from('couples')
      .update({ status: 'analise_pendente' })
      .eq('id', coupleId)

    return NextResponse.json({ success: true, id: saved.id, usedFallback })
  } catch (err: any) {
    console.error('Erro ao gerar análise:', err)
    return NextResponse.json({ error: err.message ?? 'Erro interno.' }, { status: 500 })
  }
}

// PATCH — salva edições e/ou muda status (aprovado / publicado)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ coupleId: string }> }
) {
  const { coupleId } = await params

  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

    const body = await req.json()

    // Verifica propriedade
    const { data: analise } = await supabase
      .from('dna_analyses')
      .select('id')
      .eq('couple_id', coupleId)
      .eq('celebrant_id', user.id)
      .single()

    if (!analise) return NextResponse.json({ error: 'Análise não encontrada.' }, { status: 404 })

    const admin = getAdmin()

    const updateData: Record<string, unknown> = {}
    const fields = [
      'nome_dna', 'frase_essencial',
      'traco1_misterio', 'traco2_revelacao', 'traco3_reconhecimento',
      'traco4_fio_de_ouro', 'traco5_veredito',
      'palavra_reconhecimento', 'nome_fio_de_ouro',
      'arquetipo_predominante', 'arquetipo_complementar', 'arquetipo_de_uniao',
      'celebrant_notes',
    ]
    for (const f of fields) {
      if (body[f] !== undefined) updateData[f] = body[f]
    }

    if (body.status === 'aprovado') {
      updateData.status = 'aprovado'
      updateData.approved_at = new Date().toISOString()
    }

    if (body.status === 'publicado') {
      updateData.status = 'publicado'
      updateData.published_at = new Date().toISOString()
      // Atualiza status do casal também
      await admin.from('couples').update({ status: 'analise_pronta' }).eq('id', coupleId)
    }

    await admin.from('dna_analyses').update(updateData).eq('couple_id', coupleId)

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('Erro ao atualizar análise:', err)
    return NextResponse.json({ error: err.message ?? 'Erro interno.' }, { status: 500 })
  }
}
