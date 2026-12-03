import { z } from 'zod'
import type { NomeIcone } from '../../components/Icone'
import { INSTITUICAO_VALUES } from '../../constants/instituicoes'

export const TIPOS_DIVIDA = [
  { value: 'emprestimo', label: 'Empréstimo', icone: 'cash-outline' },
  { value: 'financiamento_imovel', label: 'Financiamento do imóvel', icone: 'home-outline' },
  { value: 'financiamento_carro', label: 'Financiamento do carro', icone: 'car-outline' },
  { value: 'outro', label: 'Outra', icone: 'document-text-outline' },
] as const satisfies readonly { value: string; label: string; icone: NomeIcone }[]

export type TipoDivida = (typeof TIPOS_DIVIDA)[number]['value']

const inteiro = (minimo: number, mensagem: string) =>
  z.coerce.number({ message: mensagem }).int(mensagem).min(minimo, mensagem).max(600, 'No máximo 600 parcelas')

export const dividaSchema = z
  .object({
    nome: z.string().trim().min(1, 'Dê um nome à dívida'),
    tipo: z.enum(['emprestimo', 'financiamento_imovel', 'financiamento_carro', 'outro']),
    instituicao: z.enum(INSTITUICAO_VALUES as [string, ...string[]], { message: 'Selecione o banco' }),
    valor_parcela: z.coerce.number({ message: 'Informe o valor da parcela' }).positive('Informe o valor da parcela'),
    total_parcelas: inteiro(1, 'Informe quantas parcelas são'),
    parcelas_pagas: inteiro(0, 'Informe quantas já foram pagas'),
    primeira_parcela: z.string().min(1, 'Informe a data da 1ª parcela'),
    // aceita "1,99" e "1.99"; vazio fica sem taxa
    taxa_juros_mensal: z.preprocess(
      (valor) => (typeof valor === 'string' ? (valor.trim() === '' ? null : Number(valor.replace(',', '.'))) : valor),
      z.number({ message: 'Informe os juros em número, ex.: 1,99' }).min(0).max(30, 'Juros ao mês parecem altos demais').nullable()
    ),
  })
  .refine((dados) => dados.parcelas_pagas <= dados.total_parcelas, {
    message: 'Parcelas pagas não podem passar do total',
  })

export type DividaInput = z.infer<typeof dividaSchema>

export type Divida = {
  id: string
  nome: string
  tipo: TipoDivida
  instituicao: string
  valor_parcela: number
  total_parcelas: number
  parcelas_pagas: number
  primeira_parcela: string
  taxa_juros_mensal: number | null
}

export type ResumoDivida = {
  valorTotal: number
  valorPago: number
  valorQueFalta: number
  parcelasQueFaltam: number
  percentualPago: number
  proximoVencimento: string | null
  quitaEm: string
}
