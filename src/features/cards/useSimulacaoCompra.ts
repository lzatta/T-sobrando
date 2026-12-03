import { useState } from 'react'
import { paraDataISO } from '../../utils/data'
import { MAX_PARCELAS } from '../transactions/types'
import { simularCompra } from './calcularFatura'
import type { Cartao, Fatura } from './types'

export function useSimulacaoCompra(cartoes: Cartao[], faturas: Fatura[]) {
  const [cartaoId, setCartaoId] = useState<string | undefined>()
  const [valor, setValor] = useState('')
  const [parcelas, setParcelas] = useState('')

  const cartao = cartoes.find((item) => item.id === cartaoId) ?? cartoes[0]
  const valorNumerico = Number(valor)
  const parcelasNumerico = Number(parcelas)
  const podeSimular =
    cartao && valorNumerico > 0 && Number.isInteger(parcelasNumerico) && parcelasNumerico >= 1 && parcelasNumerico <= MAX_PARCELAS

  const meses = podeSimular
    ? simularCompra(
        faturas.filter((fatura) => fatura.cartao.id === cartao.id),
        cartao,
        valorNumerico,
        parcelasNumerico,
        paraDataISO(new Date())
      )
    : []

  return { cartao, setCartaoId, valor, setValor, parcelas, setParcelas, meses }
}
