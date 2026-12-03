import { paraDataISO } from '../../utils/data'
import type { Conquista, Evolucao, FatosDaEvolucao, FonteDeXp } from './types'

// XP conta dias e comportamentos, nunca volume: lançar 20 transações no mesmo
// dia vale o mesmo que lançar uma, para não premiar lançamento inventado
export const XP = {
  diaComRegistro: 10,
  diaDeDesafioCumprido: 15,
  habitoConsolidado: 200,
  metaCriada: 20,
  metaAlcancada: 300,
  faturaPagaEmDia: 30,
  mesNoAzul: 100,
} as const

// nível n começa em 100 × (1 + 2 + … + n−1): 0, 100, 300, 600, 1000…
export function xpParaChegarAoNivel(nivel: number) {
  return (100 * nivel * (nivel - 1)) / 2
}

export function nivelPorXp(xp: number) {
  let nivel = 1
  while (xp >= xpParaChegarAoNivel(nivel + 1)) nivel += 1
  return nivel
}

function diaAnterior(dataISO: string) {
  const [ano, mes, dia] = dataISO.split('-').map(Number)
  return paraDataISO(new Date(ano, mes - 1, dia - 1))
}

// a sequência de hoje só quebra quando o dia acaba: se ainda não registrou
// hoje, vale a sequência que terminou ontem
export function sequenciaAtual(dias: Set<string>, hojeISO: string) {
  let dia = dias.has(hojeISO) ? hojeISO : diaAnterior(hojeISO)
  let sequencia = 0
  while (dias.has(dia)) {
    sequencia += 1
    dia = diaAnterior(dia)
  }
  return sequencia
}

export function melhorSequencia(dias: Set<string>) {
  let melhor = 0
  for (const dia of dias) {
    if (dias.has(diaAnterior(dia))) continue
    let tamanho = 0
    let atual = dia
    while (dias.has(atual)) {
      tamanho += 1
      const [ano, mes, d] = atual.split('-').map(Number)
      atual = paraDataISO(new Date(ano, mes - 1, d + 1))
    }
    melhor = Math.max(melhor, tamanho)
  }
  return melhor
}

function montarConquistas(fatos: FatosDaEvolucao, melhor: number): Conquista[] {
  return [
    {
      id: 'primeiro_registro',
      nome: 'Primeiro passo',
      descricao: 'Registrou a primeira transação',
      desbloqueada: fatos.diasComRegistro.length > 0,
    },
    { id: 'sequencia_7', nome: 'Uma semana firme', descricao: '7 dias seguidos usando o app', desbloqueada: melhor >= 7 },
    { id: 'sequencia_30', nome: 'Um mês firme', descricao: '30 dias seguidos usando o app', desbloqueada: melhor >= 30 },
    { id: 'primeira_meta', nome: 'Tem um plano', descricao: 'Criou a primeira meta', desbloqueada: fatos.metasCriadas > 0 },
    { id: 'meta_alcancada', nome: 'Chegou lá', descricao: 'Completou uma meta', desbloqueada: fatos.metasAlcancadas > 0 },
    {
      id: 'primeiro_habito',
      nome: 'Virou rotina',
      descricao: 'Consolidou o primeiro hábito',
      desbloqueada: fatos.habitosConsolidados > 0,
    },
    {
      id: 'fatura_em_dia',
      nome: 'Fatura em dia',
      descricao: 'Pagou uma fatura até o vencimento',
      desbloqueada: fatos.faturasPagasEmDia > 0,
    },
    {
      id: 'mes_no_azul',
      nome: 'Mês no azul',
      descricao: 'Fechou um mês gastando menos do que recebeu',
      desbloqueada: fatos.mesesNoAzul > 0,
    },
  ]
}

export function calcularEvolucao(fatos: FatosDaEvolucao, hojeISO: string): Evolucao {
  const diasComRegistro = new Set(fatos.diasComRegistro)
  const diasAtivos = new Set([...fatos.diasComRegistro, ...fatos.diasComCheckin])

  const fontes: FonteDeXp[] = [
    { descricao: 'Dias com registro de finanças', xpPorVez: XP.diaComRegistro, vezes: diasComRegistro.size },
    { descricao: 'Dias de desafio cumpridos', xpPorVez: XP.diaDeDesafioCumprido, vezes: fatos.diasDeDesafioCumpridos },
    { descricao: 'Hábitos consolidados', xpPorVez: XP.habitoConsolidado, vezes: fatos.habitosConsolidados },
    { descricao: 'Metas criadas', xpPorVez: XP.metaCriada, vezes: fatos.metasCriadas },
    { descricao: 'Metas alcançadas', xpPorVez: XP.metaAlcancada, vezes: fatos.metasAlcancadas },
    { descricao: 'Faturas pagas em dia', xpPorVez: XP.faturaPagaEmDia, vezes: fatos.faturasPagasEmDia },
    { descricao: 'Meses no azul', xpPorVez: XP.mesNoAzul, vezes: fatos.mesesNoAzul },
  ]
  const xp = fontes.reduce((soma, fonte) => soma + fonte.xpPorVez * fonte.vezes, 0)
  const nivel = nivelPorXp(xp)
  const melhor = melhorSequencia(diasAtivos)

  return {
    xp,
    nivel,
    xpDoNivelAtual: xp - xpParaChegarAoNivel(nivel),
    xpParaProximoNivel: xpParaChegarAoNivel(nivel + 1) - xpParaChegarAoNivel(nivel),
    sequenciaAtual: sequenciaAtual(diasAtivos, hojeISO),
    melhorSequencia: melhor,
    conquistas: montarConquistas(fatos, melhor),
    fontes,
  }
}
