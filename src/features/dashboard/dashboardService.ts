import { supabase } from '../../services/supabase'
import { paraDataISO } from '../../utils/data'
import { getPainelDeContas } from '../cards/cardsService'
import { calcularSaldo, type MovimentoDoSaldo } from '../transactions/calcularSaldo'
import type { ResumoFinanceiro } from './types'

type TransacaoBruta = MovimentoDoSaldo & {
  id: string
  descricao: string | null
  data: string
  category_id: string | null
  categories: { nome: string } | null
}

export async function getResumoFinanceiro(userId: string): Promise<ResumoFinanceiro> {
  const [{ data: transacoesData, error: errTransacoes }, { data: assets, error: errAssets }, { painel }] = await Promise.all([
    supabase
      .from('transactions')
      .select('id, tipo, valor, descricao, data, category_id, forma_pagamento, vencimento, paga_em, categories(nome)')
      .eq('user_id', userId),
    supabase.from('assets').select('valor_estimado').eq('user_id', userId),
    getPainelDeContas(userId),
  ])

  if (errTransacoes) throw errTransacoes
  if (errAssets) throw errAssets

  const transacoes = transacoesData as unknown as TransacaoBruta[]

  // sem conta/saldo pré-cadastrado: o saldo começa do zero a partir da primeira
  // transação registrada no app, sempre calculado e nunca armazenado
  const hoje = new Date()
  const saldoAtual = calcularSaldo(transacoes, paraDataISO(hoje))

  const mesAtual = paraDataISO(hoje).slice(0, 7)
  const transacoesDoMes = transacoes.filter((t) => t.data.startsWith(mesAtual))
  const receitasDoMes = transacoesDoMes
    .filter((t) => t.tipo === 'receita')
    .reduce((soma, t) => soma + Number(t.valor), 0)
  const despesasDoMes = transacoesDoMes
    .filter((t) => t.tipo === 'despesa')
    .reduce((soma, t) => soma + Number(t.valor), 0)

  // Top Movimentações mistura receita e despesa de propósito (testado com blocos
  // separados e revertido) — base única de 100% para o período inteiro
  const totalAbsolutoDoMes = receitasDoMes + despesasDoMes
  const percentualDoPeriodo = (valor: number) =>
    totalAbsolutoDoMes > 0 ? (Math.abs(valor) / totalAbsolutoDoMes) * 100 : 0

  const topMovimentacoes = [...transacoesDoMes]
    .sort((a, b) => Number(b.valor) - Number(a.valor))
    .slice(0, 5)
    .map((t) => ({
      id: t.id,
      tipo: t.tipo,
      categoriaNome: t.categories?.nome ?? null,
      descricao: t.descricao || t.categories?.nome || (t.tipo === 'receita' ? 'Receita' : 'Despesa'),
      valor: Number(t.valor),
      percentualDoPeriodo: percentualDoPeriodo(Number(t.valor)),
    }))

  // Top Categorias é sempre despesa na prática, então a base do percentual continua
  // despesasDoMes — isso não faz parte da reversão acima, categoria não é "movimentação"
  const percentualDeDespesa = (valor: number) =>
    despesasDoMes > 0 ? (Math.abs(valor) / despesasDoMes) * 100 : 0
  const somaPorCategoria = new Map<string, { nome: string; total: number }>()
  transacoesDoMes
    .filter((t) => t.tipo === 'despesa')
    .forEach((t) => {
      const categoriaId = t.category_id ?? 'sem-categoria'
      const categoriaNome = t.categories?.nome ?? 'Sem categoria'
      const atual = somaPorCategoria.get(categoriaId)
      somaPorCategoria.set(categoriaId, { nome: categoriaNome, total: (atual?.total ?? 0) + Number(t.valor) })
    })

  const topCategorias = Array.from(somaPorCategoria.entries())
    .map(([categoriaId, { nome, total }]) => ({
      categoriaId,
      categoriaNome: nome,
      valorTotal: total,
      percentualDoPeriodo: percentualDeDespesa(total),
    }))
    .sort((a, b) => b.valorTotal - a.valorTotal)
    .slice(0, 5)

  const patrimonioAssets = assets.reduce((soma, asset) => soma + Number(asset.valor_estimado), 0)

  return {
    saldoAtual,
    receitasDoMes,
    despesasDoMes,
    sobrouDoMes: receitasDoMes - despesasDoMes,
    patrimonioTotal: patrimonioAssets + saldoAtual,
    aindaVaiSair:
      painel.faturas.reduce((soma, fatura) => soma + fatura.total, 0) +
      painel.boletos.reduce((soma, boleto) => soma + boleto.valor, 0),
    avisos: painel.avisos,
    topMovimentacoes,
    topCategorias,
  }
}
