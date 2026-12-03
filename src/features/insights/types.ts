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
  categoriaNome: string
  gastos: GastoNaCategoria[]
  primeiraTransacaoEm: string | null
  meta: MetaPrioritaria | null
}

export type Insight = {
  habitoRuimNome: string
  categoriaNome: string
  mediaMensal: number
  meta: { nome: string; percentualDoQueFaltaPorMes: number } | null
}
