import { z } from 'zod'
import { INSTITUICAO_VALUES } from '../../constants/instituicoes'

const diaDoMes = z.coerce
  .number({ message: 'Informe um dia entre 1 e 31' })
  .int('Informe um dia entre 1 e 31')
  .min(1, 'Informe um dia entre 1 e 31')
  .max(31, 'Informe um dia entre 1 e 31')

export const cartaoSchema = z.object({
  nome: z.string().trim().min(1, 'Dê um nome ao cartão'),
  instituicao: z.enum(INSTITUICAO_VALUES as [string, ...string[]], { message: 'Selecione o banco do cartão' }),
  dia_fechamento: diaDoMes,
  dia_vencimento: diaDoMes,
})

export type CartaoInput = z.infer<typeof cartaoSchema>

export type Cartao = {
  id: string
  nome: string
  instituicao: string
  dia_fechamento: number
  dia_vencimento: number
}

export type DiasDoCartao = Pick<Cartao, 'dia_fechamento' | 'dia_vencimento'>

export type LancamentoAPagar = {
  id: string
  descricao: string
  valor: number
  vencimento: string
  forma_pagamento: 'credito' | 'boleto'
  card_id: string | null
  paga_em: string | null
  compra_id: string | null
  parcela: number | null
  total_parcelas: number | null
}

export type Fatura = {
  cartao: Cartao
  vencimento: string
  total: number
  itens: LancamentoAPagar[]
}

export type CompraEmAberto = {
  compraId: string
  descricao: string
  parcelasQueFaltam: number
  totalParcelas: number
  valorQueFalta: number
  proximoVencimento: string
}

export type AvisoDeVencimento = {
  chave: string
  texto: string
  valor: number
  diasParaVencer: number
}

export type PainelDeContas = {
  faturas: Fatura[]
  boletos: LancamentoAPagar[]
  comprasEmAberto: CompraEmAberto[]
  avisos: AvisoDeVencimento[]
}

export type MesDaSimulacao = {
  vencimento: string
  atual: number
  comACompra: number
}
