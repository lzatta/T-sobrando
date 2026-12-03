import { diasAte } from './calcularFatura'
import type { AvisoDeVencimento, Cartao, CompraEmAberto, Fatura, LancamentoAPagar, PainelDeContas } from './types'

const DIAS_PARA_AVISAR = 3
const JANELA_DE_BOLETOS_DIAS = 60

function centavos(valor: number) {
  return Math.round(valor * 100) / 100
}

export function quandoVence(dias: number) {
  if (dias < 0) return 'está vencida'
  if (dias === 0) return 'vence hoje'
  if (dias === 1) return 'vence amanhã'
  return `vence em ${dias} dias`
}

function agruparFaturas(cartoes: Cartao[], lancamentos: LancamentoAPagar[]) {
  const faturas = new Map<string, Fatura>()
  for (const lancamento of lancamentos) {
    const cartao = cartoes.find((item) => item.id === lancamento.card_id)
    if (lancamento.forma_pagamento !== 'credito' || !cartao) continue
    const chave = `${cartao.id}:${lancamento.vencimento}`
    const fatura = faturas.get(chave) ?? { cartao, vencimento: lancamento.vencimento, total: 0, itens: [] }
    fatura.total = centavos(fatura.total + lancamento.valor)
    fatura.itens.push(lancamento)
    faturas.set(chave, fatura)
  }
  return [...faturas.values()].sort((a, b) => a.vencimento.localeCompare(b.vencimento))
}

function agruparCompras(lancamentos: LancamentoAPagar[]) {
  const compras = new Map<string, CompraEmAberto>()
  for (const lancamento of lancamentos) {
    if (!lancamento.compra_id || !lancamento.total_parcelas) continue
    const compra = compras.get(lancamento.compra_id) ?? {
      compraId: lancamento.compra_id,
      descricao: lancamento.descricao,
      parcelasQueFaltam: 0,
      totalParcelas: lancamento.total_parcelas,
      valorQueFalta: 0,
      proximoVencimento: lancamento.vencimento,
    }
    compra.parcelasQueFaltam += 1
    compra.valorQueFalta = centavos(compra.valorQueFalta + lancamento.valor)
    if (lancamento.vencimento < compra.proximoVencimento) compra.proximoVencimento = lancamento.vencimento
    compras.set(lancamento.compra_id, compra)
  }
  return [...compras.values()].sort((a, b) => a.proximoVencimento.localeCompare(b.proximoVencimento))
}

function montarAvisos(faturas: Fatura[], boletos: LancamentoAPagar[], hojeISO: string): AvisoDeVencimento[] {
  const avisosDeFatura = faturas.map((fatura) => ({
    chave: `fatura:${fatura.cartao.id}:${fatura.vencimento}`,
    texto: `Fatura do ${fatura.cartao.nome} ${quandoVence(diasAte(fatura.vencimento, hojeISO))}`,
    valor: fatura.total,
    diasParaVencer: diasAte(fatura.vencimento, hojeISO),
  }))
  const avisosDeBoleto = boletos.map((boleto) => ({
    chave: `boleto:${boleto.id}`,
    texto: `Boleto de ${boleto.descricao} ${quandoVence(diasAte(boleto.vencimento, hojeISO))}`,
    valor: boleto.valor,
    diasParaVencer: diasAte(boleto.vencimento, hojeISO),
  }))
  return [...avisosDeFatura, ...avisosDeBoleto]
    .filter((aviso) => aviso.diasParaVencer <= DIAS_PARA_AVISAR)
    .sort((a, b) => a.diasParaVencer - b.diasParaVencer)
}

export function montarPainel(cartoes: Cartao[], lancamentos: LancamentoAPagar[], hojeISO: string): PainelDeContas {
  const faturas = agruparFaturas(cartoes, lancamentos)
  const boletos = lancamentos.filter(
    (lancamento) =>
      lancamento.forma_pagamento === 'boleto' && diasAte(lancamento.vencimento, hojeISO) <= JANELA_DE_BOLETOS_DIAS
  )
  return {
    faturas,
    boletos,
    comprasEmAberto: agruparCompras(lancamentos),
    avisos: montarAvisos(faturas, boletos, hojeISO),
  }
}
