export type SlideType =
  | 'capa'
  | 'traco_header'
  | 'narrativa'
  | 'revelacao_palavra'
  | 'revelacao_fio'
  | 'arquetipos'
  | 'dna_revelado'
  | 'encerramento'

export interface Slide {
  id: number
  tipo: SlideType
  traco?: 1 | 2 | 3 | 4 | 5
  // Capa
  nomesCasal?: string
  nomeDna?: string
  fraseEssencial?: string
  // Traço header
  tracoNumero?: string
  tracoNome?: string
  oraculo?: string
  // Narrativa
  paragrafos?: string[]
  // Revelação
  titulo?: string
  destaque?: string
  contexto?: string
  // Arquétipos
  predominante?: string
  complementar?: string
  uniao?: string
  // Encerramento
  mensagem?: string
}

function splitParagrafos(texto: string): string[][] {
  const paras = texto
    .split(/\n\n+/)
    .map(p => p.trim())
    .filter(Boolean)

  // Agrupa em grupos de 2 parágrafos por slide (máx 3 para o veredito)
  const grupos: string[][] = []
  for (let i = 0; i < paras.length; i += 2) {
    grupos.push(paras.slice(i, i + 2))
  }
  return grupos
}

export interface AnaliseData {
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

export function gerarSlides(
  analise: AnaliseData,
  partner1: string,
  partner2: string
): Slide[] {
  const slides: Slide[] = []
  let id = 0

  // ── Capa ────────────────────────────────────────────────
  slides.push({
    id: id++,
    tipo: 'capa',
    nomesCasal: `${partner1} & ${partner2}`,
    nomeDna: analise.nome_dna,
    fraseEssencial: analise.frase_essencial,
  })

  // ── Traço I — O Mistério ─────────────────────────────────
  slides.push({
    id: id++,
    tipo: 'traco_header',
    traco: 1,
    tracoNumero: 'Traço I',
    tracoNome: 'O Mistério',
    oraculo: 'Aquilo que ainda não compreendemos.',
  })
  for (const grupo of splitParagrafos(analise.traco1_misterio)) {
    slides.push({ id: id++, tipo: 'narrativa', traco: 1, paragrafos: grupo })
  }

  // ── Traço II — A Revelação ───────────────────────────────
  slides.push({
    id: id++,
    tipo: 'traco_header',
    traco: 2,
    tracoNumero: 'Traço II',
    tracoNome: 'A Revelação',
    oraculo: 'Aquilo que começa a ganhar significado.',
  })
  for (const grupo of splitParagrafos(analise.traco2_revelacao)) {
    slides.push({ id: id++, tipo: 'narrativa', traco: 2, paragrafos: grupo })
  }

  // ── Traço III — O Reconhecimento ─────────────────────────
  slides.push({
    id: id++,
    tipo: 'traco_header',
    traco: 3,
    tracoNumero: 'Traço III',
    tracoNome: 'O Reconhecimento',
    oraculo: 'Aquilo que passamos a enxergar.',
  })
  for (const grupo of splitParagrafos(analise.traco3_reconhecimento)) {
    slides.push({ id: id++, tipo: 'narrativa', traco: 3, paragrafos: grupo })
  }
  slides.push({
    id: id++,
    tipo: 'revelacao_palavra',
    traco: 3,
    titulo: 'A palavra que preservou esta história',
    destaque: analise.palavra_reconhecimento,
    contexto: 'Não a mais bonita. A mais verdadeira.',
  })

  // ── Traço IV — O Fio de Ouro ─────────────────────────────
  slides.push({
    id: id++,
    tipo: 'traco_header',
    traco: 4,
    tracoNumero: 'Traço IV',
    tracoNome: 'O Fio de Ouro',
    oraculo: 'A verdade silenciosa que atravessou todos os capítulos.',
  })
  for (const grupo of splitParagrafos(analise.traco4_fio_de_ouro)) {
    slides.push({ id: id++, tipo: 'narrativa', traco: 4, paragrafos: grupo })
  }
  slides.push({
    id: id++,
    tipo: 'revelacao_fio',
    traco: 4,
    titulo: 'O fio que nunca foi perdido',
    destaque: analise.nome_fio_de_ouro,
    contexto: 'Ele atravessou cada capítulo. Silencioso. Presente.',
  })

  // ── Traço V — O Veredito ─────────────────────────────────
  slides.push({
    id: id++,
    tipo: 'traco_header',
    traco: 5,
    tracoNumero: 'Traço V',
    tracoNome: 'O Veredito',
    oraculo: 'Aquilo que a história veio dizer.',
  })
  for (const grupo of splitParagrafos(analise.traco5_veredito)) {
    slides.push({ id: id++, tipo: 'narrativa', traco: 5, paragrafos: grupo })
  }

  // ── Arquétipos ──────────────────────────────────────────
  slides.push({
    id: id++,
    tipo: 'arquetipos',
    predominante: analise.arquetipo_predominante,
    complementar: analise.arquetipo_complementar,
    uniao: analise.arquetipo_de_uniao,
  })

  // ── DNA Revelado ────────────────────────────────────────
  slides.push({
    id: id++,
    tipo: 'dna_revelado',
    nomeDna: analise.nome_dna,
    fraseEssencial: analise.frase_essencial,
    nomesCasal: `${partner1} & ${partner2}`,
  })

  // ── Encerramento ────────────────────────────────────────
  slides.push({
    id: id++,
    tipo: 'encerramento',
    nomesCasal: `${partner1} & ${partner2}`,
    mensagem: 'Que história.\n\nE, talvez pela primeira vez,\nvocês possam enxergá-la por inteiro.',
  })

  return slides
}
