import type { AvisoDeVencimento } from '../cards/types'

export type ItemTopMovimentacao = {
  id: string
  tipo: 'receita' | 'despesa'
  categoriaNome: string | null
  descricao: string
  valor: number
  percentualDoPeriodo: number
}

export type ItemTopCategoria = {
  categoriaId: string
  categoriaNome: string
  valorTotal: number
  percentualDoPeriodo: number
}

export type ResumoFinanceiro = {
  saldoAtual: number
  receitasDoMes: number
  despesasDoMes: number
  sobrouDoMes: number
  patrimonioTotal: number
  aindaVaiSair: number
  avisos: AvisoDeVencimento[]
  topMovimentacoes: ItemTopMovimentacao[]
  topCategorias: ItemTopCategoria[]
}
