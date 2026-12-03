import { paraDataISO } from '../../utils/data'
import type { Transacao } from './types'

export type PeriodoFiltro = 'mes_atual' | '3_meses' | '6_meses' | '12_meses' | '2_anos' | 'tudo' | 'personalizado'

export type FiltrosTransacao = {
  periodo: PeriodoFiltro
  inicio: string | null
  fim: string | null
  tipo: 'todos' | 'receita' | 'despesa'
  categoriaId: string | null
}

export const FILTROS_PADRAO: FiltrosTransacao = {
  periodo: 'tudo',
  inicio: null,
  fim: null,
  tipo: 'todos',
  categoriaId: null,
}

export const OPCOES_PERIODO: { value: PeriodoFiltro; label: string }[] = [
  { value: 'tudo', label: 'Tudo' },
  { value: 'mes_atual', label: 'Este mês' },
  { value: '3_meses', label: '3 meses' },
  { value: '6_meses', label: '6 meses' },
  { value: '12_meses', label: '12 meses' },
  { value: '2_anos', label: '2 anos' },
  { value: 'personalizado', label: 'Escolher datas' },
]

const MESES_DO_PERIODO: Partial<Record<PeriodoFiltro, number>> = {
  '3_meses': 3,
  '6_meses': 6,
  '12_meses': 12,
  '2_anos': 24,
}

// "3 meses" inclui o mês atual e os dois anteriores, sempre a partir do dia 1
export function intervaloDoPeriodo(filtros: FiltrosTransacao, hoje: Date): { inicio: string | null; fim: string | null } {
  if (filtros.periodo === 'tudo') return { inicio: null, fim: null }
  if (filtros.periodo === 'personalizado') return { inicio: filtros.inicio, fim: filtros.fim }
  const meses = filtros.periodo === 'mes_atual' ? 1 : (MESES_DO_PERIODO[filtros.periodo] ?? 1)
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth() - (meses - 1), 1)
  return { inicio: paraDataISO(inicio), fim: paraDataISO(hoje) }
}

export function filtrarTransacoes(transacoes: Transacao[], filtros: FiltrosTransacao, hoje: Date = new Date()) {
  const { inicio, fim } = intervaloDoPeriodo(filtros, hoje)
  return transacoes.filter(
    (transacao) =>
      (!inicio || transacao.data >= inicio) &&
      (!fim || transacao.data <= fim) &&
      (filtros.tipo === 'todos' || transacao.tipo === filtros.tipo) &&
      (!filtros.categoriaId || transacao.category_id === filtros.categoriaId)
  )
}

export function contarFiltrosAtivos(filtros: FiltrosTransacao) {
  return [filtros.periodo !== 'tudo', filtros.tipo !== 'todos', filtros.categoriaId !== null].filter(Boolean).length
}

export function totaisDoFiltro(transacoes: Transacao[]) {
  return transacoes.reduce(
    (totais, transacao) => {
      if (transacao.tipo === 'receita') totais.entrou += Number(transacao.valor)
      else totais.saiu += Number(transacao.valor)
      return totais
    },
    { entrou: 0, saiu: 0 }
  )
}
