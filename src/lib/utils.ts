import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null) {
  if (!date) return '—'
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date))
}

export function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    pendente: 'Pendente',
    formulario_enviado: 'Formulário Enviado',
    formulario_respondido: 'Formulário Respondido',
    analise_pendente: 'Análise Pendente',
    analise_pronta: 'Análise Pronta',
    relatorio_entregue: 'Relatório Entregue',
    rascunho: 'Rascunho',
    aprovado: 'Aprovado',
    publicado: 'Publicado',
    trial: 'Trial',
    active: 'Ativa',
    inactive: 'Inativa',
    cancelled: 'Cancelada',
  }
  return labels[status] ?? status
}

export function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    pendente: 'bg-gray-100 text-gray-700',
    formulario_enviado: 'bg-blue-100 text-blue-700',
    formulario_respondido: 'bg-yellow-100 text-yellow-700',
    analise_pendente: 'bg-orange-100 text-orange-700',
    analise_pronta: 'bg-purple-100 text-purple-700',
    relatorio_entregue: 'bg-green-100 text-green-700',
    rascunho: 'bg-gray-100 text-gray-700',
    aprovado: 'bg-blue-100 text-blue-700',
    publicado: 'bg-green-100 text-green-700',
    trial: 'bg-yellow-100 text-yellow-700',
    active: 'bg-green-100 text-green-700',
    inactive: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
  }
  return colors[status] ?? 'bg-gray-100 text-gray-700'
}
