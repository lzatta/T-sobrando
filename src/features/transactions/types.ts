import { z } from 'zod'
import { INSTITUICAO_VALUES } from '../../constants/instituicoes'

export const FORMAS_PAGAMENTO = [
  { value: 'pix', label: 'Pix', icone: 'flash-outline' },
  { value: 'debito', label: 'Débito', icone: 'card-outline' },
  { value: 'credito', label: 'Crédito', icone: 'card' },
  { value: 'boleto', label: 'Boleto', icone: 'barcode-outline' },
  { value: 'dinheiro', label: 'Dinheiro', icone: 'cash-outline' },
] as const

export type FormaPagamento = (typeof FORMAS_PAGAMENTO)[number]['value']

export const MAX_PARCELAS = 48

export const transacaoSchema = z
  .object({
    tipo: z.enum(['receita', 'despesa']),
    valor: z.coerce.number({ message: 'Informe um valor válido' }).positive('Informe um valor maior que zero'),
    instituicao: z.enum(INSTITUICAO_VALUES as [string, ...string[]], {
      message: 'Selecione uma instituição',
    }),
    instituicao_outro: z.string().optional(),
    category_id: z.string().min(1, 'Selecione uma categoria'),
    descricao: z.string().optional(),
    data: z.string().min(1, 'Selecione uma data'),
    forma_pagamento: z.enum(['pix', 'debito', 'credito', 'boleto', 'dinheiro']).nullable(),
    card_id: z.string().nullable(),
    vencimento: z.string().nullable(),
    parcelas: z.coerce
      .number({ message: 'Informe o número de parcelas' })
      .int('Informe o número de parcelas')
      .min(1, 'Informe pelo menos 1 parcela')
      .max(MAX_PARCELAS, `No máximo ${MAX_PARCELAS} parcelas`),
  })
  .refine((dados) => dados.forma_pagamento !== 'credito' || dados.card_id, {
    message: 'Selecione o cartão',
  })
  .refine((dados) => dados.forma_pagamento !== 'boleto' || dados.vencimento, {
    message: 'Informe o vencimento do boleto',
  })

export type TransacaoInput = z.infer<typeof transacaoSchema>

export type Transacao = {
  id: string
  tipo: 'receita' | 'despesa'
  valor: number
  descricao: string | null
  data: string
  instituicao: string
  instituicao_outro: string | null
  category_id: string | null
  forma_pagamento: FormaPagamento | null
  vencimento: string | null
  compra_id: string | null
  parcela: number | null
  total_parcelas: number | null
  categories: { nome: string } | null
}
