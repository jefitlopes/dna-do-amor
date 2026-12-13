import { buildSystemPrompt, buildUserPrompt, type JornadaRespostas } from './prompt'

export interface DnaAnalysis {
  nome_dna: string
  frase_essencial: string
  traco1_misterio: string
  traco2_revelacao: string
  traco3_reconhecimento: string
  traco4_fio_de_ouro: string
  traco5_veredito: string
  palavra_reconhecimento: string
  nome_fio_de_ouro: string
  arquetipo_predominante: string
  arquetipo_complementar: string
  arquetipo_de_uniao: string
}

// ─── Chamada à API do Groq ────────────────────────────────────────────────────

async function callGroq(systemPrompt: string, userPrompt: string): Promise<DnaAnalysis> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) throw new Error('GROQ_API_KEY não configurada.')

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.85,
      max_tokens: 4000,
      response_format: { type: 'json_object' },
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Groq API error ${response.status}: ${err}`)
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content

  if (!content) throw new Error('Resposta vazia da IA.')

  const parsed = JSON.parse(content) as DnaAnalysis
  validateAnalysis(parsed)
  return parsed
}

// ─── Validação dos campos obrigatórios ───────────────────────────────────────

function validateAnalysis(a: Partial<DnaAnalysis>): asserts a is DnaAnalysis {
  const required: (keyof DnaAnalysis)[] = [
    'nome_dna', 'frase_essencial',
    'traco1_misterio', 'traco2_revelacao', 'traco3_reconhecimento',
    'traco4_fio_de_ouro', 'traco5_veredito',
    'palavra_reconhecimento', 'nome_fio_de_ouro',
    'arquetipo_predominante', 'arquetipo_complementar', 'arquetipo_de_uniao',
  ]
  for (const field of required) {
    if (!a[field]) throw new Error(`Campo obrigatório ausente na resposta da IA: ${field}`)
  }
}

// ─── Fallback por template (quando a IA não está disponível) ─────────────────

function templateFallback(partner1: string, partner2: string, r: JornadaRespostas): DnaAnalysis {
  const valor = r.traco2_q2 ?? 'amor e cumplicidade'
  const sentimento = r.traco2_q1 ?? 'conexão profunda'
  const legado = r.traco5_q4 ?? 'uma história de amor verdadeiro'

  return {
    nome_dna: `A História de ${partner1} e ${partner2}`,
    frase_essencial: `Uma história construída sobre ${valor.toLowerCase()}.`,
    traco1_misterio: `Havia algo que ${partner1} e ${partner2} ainda não conseguiam nomear.\n\nAntes de qualquer palavra, antes de qualquer certeza, havia uma sensação.\n\nA sensação de que aquele encontro não era comum.\n\nQue aquela história — mesmo antes de ser chamada de história — já carregava algo diferente dentro de si.\n\nEles ainda não sabiam o que era. Mas sentiam.\n\nE sentir, às vezes, é tudo que a história precisa para começar.`,
    traco2_revelacao: `Com o tempo, o que parecia acaso foi ganhando forma.\n\nOs caminhos que se cruzaram — que poderiam ter seguido direções diferentes — encontraram um propósito em comum.\n\n${r.traco1_q1 ? `"${r.traco1_q1.substring(0, 100)}..."` : 'A história começou de um jeito simples.'}\n\nMas simples não quer dizer pequeno.\n\nQueria dizer verdadeiro.\n\nE o verdadeiro sempre encontra seu caminho.`,
    traco3_reconhecimento: `Existe uma palavra que preservou esta história.\n\nNão é a palavra mais bonita.\n\nÉ a mais verdadeira.\n\nEssa palavra é: ${valor}.\n\nFoi ela que sustentou cada capítulo. Foi ela que apareceu nas decisões mais difíceis. Foi ela que fez ${partner1} e ${partner2} continuarem se escolhendo — não por hábito, mas por convicção.\n\nEla sempre esteve aqui.\n\nEles apenas aprenderam a nomeá-la.`,
    traco4_fio_de_ouro: `Houve momentos em que tudo poderia ter sido diferente.\n\nMas algo permaneceu.\n\nAtravessou cada capítulo, cada transformação, cada escolha.\n\nEsse algo é: ${sentimento}.\n\nNão como emoção passageira — como estrutura.\n\nComo o fio invisível que costurou cada parte desta história em uma narrativa só.\n\nEle nunca sumiu.\n\nMesmo quando não era visto, estava lá.`,
    traco5_veredito: `A vida escreveu nesta história: ${legado}.\n\nIsso não se perde.`,
    palavra_reconhecimento: valor.split(' ').slice(0, 3).join(' '),
    nome_fio_de_ouro: sentimento.split(' ').slice(0, 3).join(' '),
    arquetipo_predominante: 'O Companheiro',
    arquetipo_complementar: 'O Cuidador',
    arquetipo_de_uniao: 'Os Guardiões da Própria História',
  }
}

// ─── Função principal exportada ───────────────────────────────────────────────

export async function generateDnaAnalysis(
  partner1: string,
  partner2: string,
  respostas: JornadaRespostas
): Promise<{ analysis: DnaAnalysis; usedFallback: boolean }> {
  const systemPrompt = buildSystemPrompt()
  const userPrompt = buildUserPrompt(partner1, partner2, respostas)

  // Tenta Groq primeiro
  if (process.env.GROQ_API_KEY) {
    try {
      const analysis = await callGroq(systemPrompt, userPrompt)
      return { analysis, usedFallback: false }
    } catch (err) {
      console.error('Groq falhou, usando fallback:', err)
    }
  }

  // Template como fallback
  return { analysis: templateFallback(partner1, partner2, respostas), usedFallback: true }
}
