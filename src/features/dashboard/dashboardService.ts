import { supabase } from '../../services/supabase'
import { paraDataISO } from '../../utils/data'
import { getPainelDeContas } from '../cards/cardsService'
import { totalQueFaltaPagar } from '../debts/calcularDivida'
import { listDividas } from '../debts/debtsService'
import { calcularSaldo, type MovimentoDoSaldo } from '../transactions/calcularSaldo'
import type { ResumoFinanceiro } from './types'

type TransacaoBruta = MovimentoDoSaldo & {
  id: string
  descricao: string | null
  data: string
  category_id: string | null
  compra_id: string | null
  categories: { nome: string } | null
}

// compra parcelada aparece uma vez só, com o valor das parcelas somado
function juntarParcelas(lista: TransacaoBruta[]) {
  const porCompra = new Map<string, TransacaoBruta>()
  const avulsas: TransacaoBruta[] = []
  for (const transacao of lista) {
    if (!transacao.compra_id) {
      avulsas.push(transacao)
      continue
    }
    const atual = porCompra.get(transacao.compra_id)
    porCompra.set(
      transacao.compra_id,
      atual ? { ...atual, valor: Number(atual.valor) + Number(transacao.valor) } : transacao
    )
  }
  return [...avulsas, ...porCompra.values()]
}

export async function getResumoFinanceiro(userId: string): Promise<ResumoFinanceiro> {
  const [{ data: transacoesData, error: errTransacoes }, { data: assets, error: errAssets }, { painel }, dividas] =
    await Promise.all([
      supabase
        .from('transactions')
        .select('id, tipo, valor, descricao, data, category_id, compra_id, forma_pagamento, vencimento, paga_em, categories(nome)')
        .eq('user_id', userId),
      supabase.from('assets').select('valor_estimado').eq('user_id', userId),
      getPainelDeContas(userId),
      listDividas(userId),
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
  const inicioDoMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1)
  const mesAnterior = paraDataISO(new Date(inicioDoMes.getFullYear(), inicioDoMes.getMonth() - 1, 1)).slice(0, 7)
  const transacoesMesAnterior = transacoes.filter((t) => t.data.startsWith(mesAnterior))
  const somar = (lista: TransacaoBruta[], tipo: 'receita' | 'despesa') =>
    lista.filter((t) => t.tipo === tipo).reduce((soma, t) => soma + Number(t.valor), 0)

  const totalAbsolutoDoMes = receitasDoMes + despesasDoMes
  const percentualDoPeriodo = (valor: number) =>
    totalAbsolutoDoMes > 0 ? (Math.abs(valor) / totalAbsolutoDoMes) * 100 : 0

  const top5 = (lista: TransacaoBruta[]) =>
    juntarParcelas(lista)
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
  const topMovimentacoes = {
    tudo: top5(transacoesDoMes),
    receita: top5(transacoesDoMes.filter((t) => t.tipo === 'receita')),
    despesa: top5(transacoesDoMes.filter((t) => t.tipo === 'despesa')),
  }

  // Top Categorias é sempre despesa na prática, então a base do percentual continua
  // despesasDoMes — isso não faz parte da reversão acima, categoria não é "movimentação"
  const percentualDeDespesa = (valor: number) => (despesasDoMes > 0 ? (Math.abs(valor) / despesasDoMes) * 100 : 0)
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
    // patrimônio líquido: bens + saldo − o que ainda falta pagar de dívidas
    patrimonioTotal: patrimonioAssets + saldoAtual - totalQueFaltaPagar(dividas),
    aindaVaiSair:
      painel.faturas.reduce((soma, fatura) => soma + fatura.total, 0) +
      painel.boletos.reduce((soma, boleto) => soma + boleto.valor, 0),
    avisos: painel.avisos,
    topMovimentacoes,
    receitasMesAnterior: somar(transacoesMesAnterior, 'receita'),
    despesasMesAnterior: somar(transacoesMesAnterior, 'despesa'),
    topCategorias,
  }
}
