import { supabase } from '../../services/supabase'
import { paraDataISO } from '../../utils/data'
import { montarPainel } from './montarPainel'
import { cartaoSchema, type Cartao, type CartaoInput, type LancamentoAPagar } from './types'

const CAMPOS_CARTAO = 'id, nome, instituicao, dia_fechamento, dia_vencimento'

export async function listCartoes(userId: string): Promise<Cartao[]> {
  const { data, error } = await supabase.from('cards').select(CAMPOS_CARTAO).eq('user_id', userId).order('nome')
  if (error) throw error
  return data
}

export async function getCartao(id: string): Promise<Cartao> {
  const { data, error } = await supabase.from('cards').select(CAMPOS_CARTAO).eq('id', id).single()
  if (error) throw error
  return data
}

export async function createCartao(userId: string, input: CartaoInput) {
  const dados = cartaoSchema.parse(input)
  const { error } = await supabase.from('cards').insert({ user_id: userId, ...dados })
  if (error) throw error
}

// o banco recusa excluir cartão com compras (on delete restrict): o histórico
// da fatura não pode sumir junto com o cartão
export async function deleteCartao(id: string) {
  const { count, error: erroContagem } = await supabase
    .from('transactions')
    .select('id', { count: 'exact', head: true })
    .eq('card_id', id)
  if (erroContagem) throw erroContagem
  if (count) return { excluido: false as const }

  const { error } = await supabase.from('cards').delete().eq('id', id)
  if (error) throw error
  return { excluido: true as const }
}

// tudo que ainda vai sair do saldo: crédito com fatura não paga e boleto que não venceu
export async function listLancamentosAPagar(userId: string): Promise<LancamentoAPagar[]> {
  const hojeISO = paraDataISO(new Date())
  const { data, error } = await supabase
    .from('transactions')
    .select('id, descricao, valor, vencimento, forma_pagamento, card_id, paga_em, parcela, total_parcelas, compra_id, categories(nome)')
    .eq('user_id', userId)
    .eq('tipo', 'despesa')
    .or(`and(forma_pagamento.eq.credito,paga_em.is.null),and(forma_pagamento.eq.boleto,vencimento.gt.${hojeISO})`)
    .order('vencimento', { ascending: true })
  if (error) throw error

  return (data as unknown as (LancamentoAPagar & { categories: { nome: string } | null })[]).map((linha) => ({
    ...linha,
    valor: Number(linha.valor),
    descricao: linha.descricao || linha.categories?.nome || 'Compra',
  }))
}

export async function pagarFatura(cartaoId: string, vencimento: string) {
  const { error } = await supabase
    .from('transactions')
    .update({ paga_em: paraDataISO(new Date()) })
    .eq('card_id', cartaoId)
    .eq('vencimento', vencimento)
    .is('paga_em', null)
  if (error) throw error
}

export async function getPainelDeContas(userId: string) {
  const [cartoes, lancamentos] = await Promise.all([listCartoes(userId), listLancamentosAPagar(userId)])
  return { cartoes, painel: montarPainel(cartoes, lancamentos, paraDataISO(new Date())) }
}
