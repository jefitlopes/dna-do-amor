export const ARCHETYPES = [
  // Grupo 1 — Buscadores de Segurança
  {
    nome: 'O Protetor Ferido',
    grupo: 'Segurança',
    busca: 'Cura',
    descricao: 'Se desarma apenas no refúgio seguro; busca curar e ser curado',
  },
  {
    nome: 'O Governante',
    grupo: 'Segurança',
    busca: 'Legado',
    descricao: 'Constrói estrutura sólida, provê segurança, pensa no futuro',
  },
  {
    nome: 'O Cuidador',
    grupo: 'Segurança',
    busca: 'Sustento emocional',
    descricao: 'Antecipa necessidades, cria ambiente caloroso, serve com amor',
  },
  // Grupo 2 — Buscadores de Mudança
  {
    nome: 'O Escolhido Relutante',
    grupo: 'Mudança',
    busca: 'Propósito',
    descricao: 'Desperta coragem oculta sob o desafio, transforma-se pelo chamado',
  },
  {
    nome: 'O Rebelde',
    grupo: 'Mudança',
    busca: 'Liberdade',
    descricao: 'Cumplicidade absoluta, recusa convenções, cria as próprias regras',
  },
  {
    nome: 'O Mago',
    grupo: 'Mudança',
    busca: 'Alquimia',
    descricao: 'Transforma crises em evolução, vê significado onde outros veem caos',
  },
  // Grupo 3 — Buscadores de Conexão
  {
    nome: 'O Amante',
    grupo: 'Conexão',
    busca: 'Fusão',
    descricao: 'Máxima intimidade física e emocional, presença total um no outro',
  },
  {
    nome: 'O Bobo da Corte',
    grupo: 'Conexão',
    busca: 'Leveza',
    descricao: 'Desarma o estresse, lembra que a jornada deve ser divertida',
  },
  {
    nome: 'O Companheiro',
    grupo: 'Conexão',
    busca: 'Parceria real',
    descricao: 'Aliado incondicional, igualdade absoluta, caminha lado a lado',
  },
  // Grupo 4 — Buscadores de Significado
  {
    nome: 'O Inocente',
    grupo: 'Significado',
    busca: 'Renovação',
    descricao: 'Limpeza do cinismo com pureza e esperança, começa sempre de novo',
  },
  {
    nome: 'O Sábio',
    grupo: 'Significado',
    busca: 'Verdade',
    descricao: 'Guia com sabedoria pelas tempestades existenciais',
  },
  {
    nome: 'O Explorador',
    grupo: 'Significado',
    busca: 'Expansão',
    descricao: 'Descobre novos mundos, foge da rotina, cresce por aventura',
  },
]

export const ARCHETYPES_LIST = ARCHETYPES.map(a => `${a.nome} (${a.grupo} — busca: ${a.busca})`).join('\n')
