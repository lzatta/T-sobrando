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

function mesesEntre(deISO: string, ateISO: string) {
  const [anoDe, mesDe] = deISO.split('-').map(Number)
  const [anoAte, mesAte] = ateISO.split('-').map(Number)
  return Math.max(anoAte * 12 + mesAte - (anoDe * 12 + mesDe), 0)
}

// adiantar parcelas tira os juros dos meses que faltavam (CDC, art. 52 §2º):
// cada parcela adiantada vale hoje parcela / (1 + taxa)^(meses até ela vencer).
// Adianta sempre as últimas, que são as que têm mais juros embutidos.
export function simularQuitacao(divida: Divida, taxaMensalPercentual: number, parcelasAdiantadas: number, hojeISO: string) {
  const vencimentos = vencimentosMensais(divida.primeira_parcela, divida.total_parcelas)
  const restantes = vencimentos.slice(divida.parcelas_pagas)
  const quantidade = Math.min(Math.max(Math.floor(parcelasAdiantadas), 0), restantes.length)
  const taxa = Math.max(taxaMensalPercentual, 0) / 100
  const adiantadas = restantes.slice(restantes.length - quantidade)

  const valorHoje = adiantadas.reduce(
    (soma, vencimento) => soma + Number(divida.valor_parcela) / Math.pow(1 + taxa, mesesEntre(hojeISO, vencimento)),
    0
  )
  const valorSemDesconto = Number(divida.valor_parcela) * quantidade
  const sobram = restantes.slice(0, restantes.length - quantidade)

  return {
    parcelasAdiantadas: quantidade,
    valorHoje: centavos(valorHoje),
    economia: centavos(valorSemDesconto - valorHoje),
    novaQuitacao: sobram.length > 0 ? sobram[sobram.length - 1] : hojeISO,
    mesesAMenos: quantidade,
  }
}
