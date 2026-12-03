import type { FormaPagamento } from './types'

export type MovimentoDoSaldo = {
  tipo: 'receita' | 'despesa'
  valor: number
  forma_pagamento: FormaPagamento | null
  vencimento: string | null
  paga_em: string | null
}

// crédito só sai do saldo quando a fatura é paga; boleto sai sozinho no
// vencimento; Pix, débito e dinheiro (e transações antigas, sem forma) saem na hora
export function jaSaiuDoSaldo(movimento: MovimentoDoSaldo, hojeISO: string) {
  if (movimento.forma_pagamento === 'credito') return movimento.paga_em !== null
  if (movimento.forma_pagamento === 'boleto') return !movimento.vencimento || movimento.vencimento <= hojeISO
  return true
}

export function calcularSaldo(movimentos: MovimentoDoSaldo[], hojeISO: string) {
  return movimentos.reduce((saldo, movimento) => {
    if (movimento.tipo === 'receita') return saldo + Number(movimento.valor)
    return jaSaiuDoSaldo(movimento, hojeISO) ? saldo - Number(movimento.valor) : saldo
  }, 0)
}
