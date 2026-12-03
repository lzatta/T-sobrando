import { paraDataISO } from '../../utils/data'
import type { DiasDoCartao, MesDaSimulacao } from './types'

function ultimoDiaDoMes(ano: number, mesBaseZero: number) {
  return new Date(ano, mesBaseZero + 1, 0).getDate()
}

// mês fora de 0..11 vira o mês certo de outro ano; dia 31 em mês de 30 dias vira o último dia
function dataNoMes(ano: number, mesBaseZero: number, dia: number) {
  const primeiroDia = new Date(ano, mesBaseZero, 1)
  const diaAjustado = Math.min(dia, ultimoDiaDoMes(primeiroDia.getFullYear(), primeiroDia.getMonth()))
  return paraDataISO(new Date(primeiroDia.getFullYear(), primeiroDia.getMonth(), diaAjustado))
}

function partesDaData(dataISO: string) {
  const [ano, mes, dia] = dataISO.split('-').map(Number)
  return { ano, mesBaseZero: mes - 1, dia }
}

// compra feita no dia do fechamento ou depois já entra na fatura seguinte
export function vencimentoDaFatura(dataCompra: string, cartao: DiasDoCartao, parcelasAFrente = 0) {
  const { ano, mesBaseZero, dia } = partesDaData(dataCompra)
  const fechamentoNesteMes = Math.min(cartao.dia_fechamento, ultimoDiaDoMes(ano, mesBaseZero))
  const mesDoFechamento = mesBaseZero + (dia >= fechamentoNesteMes ? 1 : 0)
  const venceNoMesSeguinteAoFechamento = cartao.dia_vencimento <= cartao.dia_fechamento
  const mesDoVencimento = mesDoFechamento + (venceNoMesSeguinteAoFechamento ? 1 : 0) + parcelasAFrente
  return dataNoMes(ano, mesDoVencimento, cartao.dia_vencimento)
}

export function vencimentosMensais(primeiroVencimento: string, quantidade: number) {
  const { ano, mesBaseZero, dia } = partesDaData(primeiroVencimento)
  return Array.from({ length: quantidade }, (_, indice) => dataNoMes(ano, mesBaseZero + indice, dia))
}

// os centavos que sobram da divisão ficam na primeira parcela, como fazem as lojas
export function dividirEmParcelas(valor: number, quantidade: number) {
  const centavos = Math.round(valor * 100)
  const base = Math.floor(centavos / quantidade)
  const resto = centavos - base * quantidade
  return Array.from({ length: quantidade }, (_, indice) => (indice === 0 ? base + resto : base) / 100)
}

export function diasAte(dataISO: string, hojeISO: string) {
  const umDia = 24 * 60 * 60 * 1000
  const alvo = partesDaData(dataISO)
  const hoje = partesDaData(hojeISO)
  return Math.round(
    (Date.UTC(alvo.ano, alvo.mesBaseZero, alvo.dia) - Date.UTC(hoje.ano, hoje.mesBaseZero, hoje.dia)) / umDia
  )
}

export function simularCompra(
  faturasEmAberto: { vencimento: string; total: number }[],
  cartao: DiasDoCartao,
  valor: number,
  parcelas: number,
  hojeISO: string
): MesDaSimulacao[] {
  const valores = dividirEmParcelas(valor, parcelas)
  return valores.map((valorDaParcela, indice) => {
    const vencimento = vencimentoDaFatura(hojeISO, cartao, indice)
    const atual = faturasEmAberto
      .filter((fatura) => fatura.vencimento === vencimento)
      .reduce((soma, fatura) => soma + fatura.total, 0)
    return { vencimento, atual, comACompra: atual + valorDaParcela }
  })
}
