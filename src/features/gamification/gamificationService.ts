import { supabase } from '../../services/supabase'
import { paraDataISO } from '../../utils/data'
import { calcularCheckinsFinanceiros } from '../challenges/calcularCheckins'
import { calcularEvolucao } from './calcularEvolucao'
import type { FatosDaEvolucao } from './types'

type TransacaoDaEvolucao = {
  created_at: string
  tipo: 'receita' | 'despesa'
  valor: number
  data: string
  category_id: string | null
  card_id: string | null
  vencimento: string | null
  paga_em: string | null
}

type DesafioDaEvolucao = {
  id: string
  status: string
  origem: string
  categoria_id: string | null
  gerado_em: string
  updated_at: string
}

// desafio financeiro não guarda check-in: os dias cumpridos são refeitos a
// partir dos gastos, do início do desafio até hoje (ou até ele ser encerrado)
function diasCumpridosEmDesafiosFinanceiros(desafios: DesafioDaEvolucao[], transacoes: TransacaoDaEvolucao[]) {
  return desafios
    .filter((desafio) => desafio.origem === 'financeira' && desafio.categoria_id)
    .reduce((total, desafio) => {
      const datasComGasto = transacoes
        .filter((transacao) => transacao.tipo === 'despesa' && transacao.category_id === desafio.categoria_id)
        .map((transacao) => transacao.data)
      const fim = desafio.status === 'ativo' ? new Date() : new Date(desafio.updated_at)
      const checkins = calcularCheckinsFinanceiros(desafio.id, datasComGasto, desafio.gerado_em, fim)
      return total + checkins.filter((checkin) => checkin.tipo === 'cumprido').length
    }, 0)
}

function contarFaturasPagasEmDia(transacoes: TransacaoDaEvolucao[]) {
  const emDiaPorFatura = new Map<string, boolean>()
  for (const transacao of transacoes) {
    if (!transacao.card_id || !transacao.paga_em || !transacao.vencimento) continue
    const chave = `${transacao.card_id}:${transacao.vencimento}`
    const emDia = transacao.paga_em <= transacao.vencimento
    emDiaPorFatura.set(chave, (emDiaPorFatura.get(chave) ?? true) && emDia)
  }
  return [...emDiaPorFatura.values()].filter(Boolean).length
}

// só conta mês que já terminou: o mês atual ainda pode virar
function contarMesesNoAzul(transacoes: TransacaoDaEvolucao[], hojeISO: string) {
  const mesAtual = hojeISO.slice(0, 7)
  const saldoPorMes = new Map<string, { receitas: number; despesas: number }>()
  for (const transacao of transacoes) {
    const mes = transacao.data.slice(0, 7)
    if (mes >= mesAtual) continue
    const atual = saldoPorMes.get(mes) ?? { receitas: 0, despesas: 0 }
    if (transacao.tipo === 'receita') atual.receitas += Number(transacao.valor)
    else atual.despesas += Number(transacao.valor)
    saldoPorMes.set(mes, atual)
  }
  return [...saldoPorMes.values()].filter((mes) => mes.receitas > 0 && mes.receitas > mes.despesas).length
}

export async function getEvolucao(userId: string) {
  const [transacoes, checkins, desafios, metas] = await Promise.all([
    supabase
      .from('transactions')
      .select('created_at, tipo, valor, data, category_id, card_id, vencimento, paga_em')
      .eq('user_id', userId),
    supabase.from('habit_checkins').select('data, tipo').eq('user_id', userId),
    supabase
      .from('challenges')
      .select('id, status, origem, categoria_id, gerado_em, updated_at')
      .eq('user_id', userId),
    supabase.from('goals').select('valor_alvo, valor_atual').eq('user_id', userId),
  ])
  for (const resposta of [transacoes, checkins, desafios, metas]) {
    if (resposta.error) throw resposta.error
  }

  const listaTransacoes = transacoes.data as TransacaoDaEvolucao[]
  const listaDesafios = desafios.data as DesafioDaEvolucao[]
  const listaCheckins = checkins.data as { data: string; tipo: string }[]
  const listaMetas = metas.data as { valor_alvo: number; valor_atual: number }[]
  const hojeISO = paraDataISO(new Date())

  const fatos: FatosDaEvolucao = {
    diasComRegistro: listaTransacoes.map((transacao) => paraDataISO(new Date(transacao.created_at))),
    diasComCheckin: listaCheckins.map((checkin) => checkin.data),
    diasDeDesafioCumpridos:
      listaCheckins.filter((checkin) => checkin.tipo === 'cumprido').length +
      diasCumpridosEmDesafiosFinanceiros(listaDesafios, listaTransacoes),
    habitosConsolidados: listaDesafios.filter((desafio) => desafio.status === 'consolidado').length,
    metasCriadas: listaMetas.length,
    metasAlcancadas: listaMetas.filter((meta) => Number(meta.valor_atual) >= Number(meta.valor_alvo)).length,
    faturasPagasEmDia: contarFaturasPagasEmDia(listaTransacoes),
    mesesNoAzul: contarMesesNoAzul(listaTransacoes, hojeISO),
  }

  return calcularEvolucao(fatos, hojeISO)
}
