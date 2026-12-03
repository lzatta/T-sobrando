import { vencimentosMensais } from '../cards/calcularFatura'
import type { Divida, ResumoDivida } from './types'

function centavos(valor: number) {
  return Math.round(valor * 100) / 100
}

// parcela N vence N-1 meses depois da primeira; dívida quitada não tem próximo vencimento
export function resumirDivida(divida: Divida): ResumoDivida {
  const vencimentos = vencimentosMensais(divida.primeira_parcela, divida.total_parcelas)
  const parcelasQueFaltam = divida.total_parcelas - divida.parcelas_pagas
  const valorTotal = centavos(Number(divida.valor_parcela) * divida.total_parcelas)
  const valorPago = centavos(Number(divida.valor_parcela) * divida.parcelas_pagas)
  return {
    valorTotal,
    valorPago,
    valorQueFalta: centavos(valorTotal - valorPago),
    parcelasQueFaltam,
    percentualPago: (divida.parcelas_pagas / divida.total_parcelas) * 100,
    proximoVencimento: parcelasQueFaltam > 0 ? vencimentos[divida.parcelas_pagas] : null,
    quitaEm: vencimentos[vencimentos.length - 1],
  }
}

export function totalQueFaltaPagar(dividas: Divida[]) {
  return centavos(dividas.reduce((soma, divida) => soma + resumirDivida(divida).valorQueFalta, 0))
}
