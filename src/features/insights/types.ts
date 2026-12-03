export type GastoNaCategoria = {
  valor: number
  data: string
}

export type MetaPrioritaria = {
  nome: string
  valorAlvo: number
  valorAtual: number
}

export type DadosInsight = {
  habitoRuimNome: string
  substitutoNome: string
  categoriaNome: string
  gastos: GastoNaCategoria[]
  primeiraTransacaoEm: string | null
  meta: MetaPrioritaria | null
}

export type Insight = {
  habitoRuimNome: string
  substitutoNome: string
  categoriaNome: string
  mediaMensal: number
  meta: { nome: string; falta: number; percentualDoQueFaltaPorMes: number } | null
}

export type FracaoTroca = '0.1' | '0.25' | '0.5'

export type Simulacao = {
  economiaMensal: number
  mesesParaMeta: number | null
}
