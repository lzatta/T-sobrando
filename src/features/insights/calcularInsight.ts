import { paraDataISO } from '../../utils/data'
import type { DadosInsight, FracaoTroca, Insight, Simulacao } from './types'

export const JANELA_DIAS = 90
const MIN_GASTOS_NA_JANELA = 3
const MIN_DIAS_DE_HISTORICO = 30
const DIAS_POR_MES = 30

function diasEntre(inicioISO: string, hoje: Date) {
  const [ano, mes, dia] = inicioISO.split('-').map(Number)
  const inicio = new Date(ano, mes - 1, dia)
  const hojeSemHora = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate())
  return Math.floor((hojeSemHora.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)) + 1
}

export function inicioDaJanela(hoje: Date) {
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - (JANELA_DIAS - 1))
  return paraDataISO(inicio)
}

// dado derivado e barato: calculado na hora, nunca armazenado. Com pouco
// histórico a média sairia distorcida, então o insight espera em vez de
// mostrar um número fraco (MAPEAMENTO_WIREFRAME_FINPATCH.md, seção 11)
export function calcularInsight(dados: DadosInsight, hoje: Date = new Date()): Insight | null {
  if (!dados.primeiraTransacaoEm) return null

  const diasDeHistorico = diasEntre(dados.primeiraTransacaoEm, hoje)
  if (diasDeHistorico < MIN_DIAS_DE_HISTORICO) return null

  const inicio = inicioDaJanela(hoje)
  const gastosNaJanela = dados.gastos.filter((gasto) => gasto.data >= inicio)
  if (gastosNaJanela.length < MIN_GASTOS_NA_JANELA) return null

  const total = gastosNaJanela.reduce((soma, gasto) => soma + gasto.valor, 0)
  const mesesNaJanela = Math.min(JANELA_DIAS, diasDeHistorico) / DIAS_POR_MES
  const mediaMensal = total / mesesNaJanela
  if (mediaMensal <= 0) return null

  const faltaParaMeta = dados.meta ? dados.meta.valorAlvo - dados.meta.valorAtual : 0
  const meta =
    dados.meta && faltaParaMeta > 0
      ? { nome: dados.meta.nome, falta: faltaParaMeta, percentualDoQueFaltaPorMes: (mediaMensal / faltaParaMeta) * 100 }
      : null

  return {
    habitoRuimNome: dados.habitoRuimNome,
    substitutoNome: dados.substitutoNome,
    categoriaNome: dados.categoriaNome,
    mediaMensal,
    meta,
  }
}

// recomendação simples: quanto sobra por mês trocando parte das vezes do
// hábito pelo substituto, e em quantos meses isso sozinho fecha a meta
export function simularTroca(insight: Insight, fracao: FracaoTroca): Simulacao {
  const economiaMensal = insight.mediaMensal * Number(fracao)
  const mesesParaMeta = insight.meta ? Math.ceil(insight.meta.falta / economiaMensal) : null
  return { economiaMensal, mesesParaMeta }
}
