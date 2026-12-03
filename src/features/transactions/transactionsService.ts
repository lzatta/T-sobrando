import { supabase } from '../../services/supabase'
import { paraDataISO } from '../../utils/data'
import { calcularSaldo, type MovimentoDoSaldo } from './calcularSaldo'
import { getCartao } from '../cards/cardsService'
import { dividirEmParcelas, vencimentoDaFatura, vencimentosMensais } from '../cards/calcularFatura'
import { transacaoSchema, type Transacao, type TransacaoInput } from './types'

const CAMPOS_TRANSACAO =
  'id, tipo, valor, descricao, data, instituicao, instituicao_outro, category_id, forma_pagamento, vencimento, compra_id, parcela, total_parcelas, categories(nome)'

export async function listTransacoes(userId: string): Promise<Transacao[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select(CAMPOS_TRANSACAO)
    .eq('user_id', userId)
    .order('data', { ascending: false })
    .order('created_at', { ascending: false })
    .order('parcela', { ascending: true })
  if (error) throw error
  return juntarParcelas(data as unknown as Transacao[])
}

// a lista mostra a compra parcelada uma vez só, com o valor total
function juntarParcelas(transacoes: Transacao[]) {
  const totalPorCompra = new Map<string, number>()
  transacoes.forEach((transacao) => {
    if (!transacao.compra_id) return
    totalPorCompra.set(transacao.compra_id, (totalPorCompra.get(transacao.compra_id) ?? 0) + Number(transacao.valor))
  })
  return transacoes
    .filter((transacao) => !transacao.compra_id || transacao.parcela === 1)
    .map((transacao) =>
      transacao.compra_id ? { ...transacao, valor: totalPorCompra.get(transacao.compra_id) ?? transacao.valor } : transacao
    )
}

async function vencimentosDasParcelas(dados: TransacaoInput, parcelas: number) {
  if (dados.forma_pagamento === 'credito') {
    const cartao = await getCartao(dados.card_id!)
    const vencimentos = Array.from({ length: parcelas }, (_, indice) => vencimentoDaFatura(dados.data, cartao, indice))
    return { vencimentos, instituicao: cartao.instituicao }
  }
  if (dados.forma_pagamento === 'boleto') {
    return { vencimentos: vencimentosMensais(dados.vencimento!, parcelas), instituicao: dados.instituicao }
  }
  return { vencimentos: [null], instituicao: dados.instituicao }
}

// compra parcelada vira uma linha por parcela, todas com a data da compra
// (é nela que o gasto aconteceu) e cada uma com o vencimento da sua fatura ou boleto
export async function createTransacao(userId: string, input: TransacaoInput) {
  const dados = transacaoSchema.parse(input)
  const ehDespesaAPrazo = dados.tipo === 'despesa' && (dados.forma_pagamento === 'credito' || dados.forma_pagamento === 'boleto')
  const parcelas = ehDespesaAPrazo ? dados.parcelas : 1
  const { vencimentos, instituicao } = await vencimentosDasParcelas(dados, parcelas)
  const valores = dividirEmParcelas(dados.valor, parcelas)

  const linhas = vencimentos.map((vencimento, indice) => ({
    user_id: userId,
    instituicao,
    instituicao_outro: instituicao === 'outro' ? dados.instituicao_outro || null : null,
    category_id: dados.category_id,
    tipo: dados.tipo,
    valor: valores[indice],
    descricao: dados.descricao || null,
    data: dados.data,
    forma_pagamento: dados.tipo === 'despesa' ? dados.forma_pagamento : null,
    card_id: dados.tipo === 'despesa' && dados.forma_pagamento === 'credito' ? dados.card_id : null,
    vencimento,
    parcela: parcelas > 1 ? indice + 1 : null,
    total_parcelas: parcelas > 1 ? parcelas : null,
  }))

  const { data: inseridas, error } = await supabase.from('transactions').insert(linhas).select('id')
  if (error) throw error
  if (parcelas === 1) return

  const ids = inseridas.map((linha) => linha.id as string)
  const { error: erroAgrupar } = await supabase.from('transactions').update({ compra_id: ids[0] }).in('id', ids)
  if (erroAgrupar) throw erroAgrupar
}

// excluir uma parcela exclui a compra inteira, senão sobram parcelas soltas
export async function deleteTransacao(transacao: Pick<Transacao, 'id' | 'compra_id'>) {
  const consulta = supabase.from('transactions').delete()
  const { error } = transacao.compra_id
    ? await consulta.eq('compra_id', transacao.compra_id)
    : await consulta.eq('id', transacao.id)
  if (error) throw error
}

export async function getSaldoAtual(userId: string) {
  const { data, error } = await supabase
    .from('transactions')
    .select('tipo, valor, forma_pagamento, vencimento, paga_em')
    .eq('user_id', userId)
  if (error) throw error
  return calcularSaldo(data as MovimentoDoSaldo[], paraDataISO(new Date()))
}
