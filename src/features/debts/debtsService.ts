import { supabase } from '../../services/supabase'
import { dividaSchema, type Divida, type DividaInput } from './types'

const CAMPOS = 'id, nome, tipo, instituicao, valor_parcela, total_parcelas, parcelas_pagas, primeira_parcela, taxa_juros_mensal'

export async function listDividas(userId: string): Promise<Divida[]> {
  const { data, error } = await supabase.from('debts').select(CAMPOS).eq('user_id', userId).order('created_at')
  if (error) throw error
  return (data ?? []).map((linha) => ({
    ...linha,
    valor_parcela: Number(linha.valor_parcela),
    taxa_juros_mensal: linha.taxa_juros_mensal === null ? null : Number(linha.taxa_juros_mensal),
  })) as Divida[]
}

export async function createDivida(userId: string, input: DividaInput) {
  const dados = dividaSchema.parse(input)
  const { error } = await supabase.from('debts').insert({ user_id: userId, ...dados })
  if (error) throw error
}

export async function deleteDivida(id: string) {
  const { error } = await supabase.from('debts').delete().eq('id', id)
  if (error) throw error
}

// marca a parcela e lança a despesa juntos, numa função do banco (tudo ou nada)
export async function pagarParcela(id: string) {
  const { error } = await supabase.rpc('pagar_parcela_divida', { divida_id: id })
  if (error) throw error
}
