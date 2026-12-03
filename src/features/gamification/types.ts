export type FatosDaEvolucao = {
  // dia local (AAAA-MM-DD) em que cada transação foi registrada no app
  diasComRegistro: string[]
  diasComCheckin: string[]
  diasDeDesafioCumpridos: number
  habitosConsolidados: number
  metasCriadas: number
  metasAlcancadas: number
  faturasPagasEmDia: number
  mesesNoAzul: number
}

export type Conquista = {
  id: string
  nome: string
  descricao: string
  desbloqueada: boolean
}

export type FonteDeXp = {
  descricao: string
  xpPorVez: number
  vezes: number
}

export type Evolucao = {
  xp: number
  nivel: number
  xpDoNivelAtual: number
  xpParaProximoNivel: number
  sequenciaAtual: number
  melhorSequencia: number
  conquistas: Conquista[]
  fontes: FonteDeXp[]
}
