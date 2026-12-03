type ItemDeAjuda = { titulo: string; texto: string }
type Ajuda = { titulo: string; itens: ItemDeAjuda[] }

export const AJUDA = {
  dashboard: {
    titulo: 'Seu resumo do mês',
    itens: [
      {
        titulo: 'Tá sobrando',
        texto: 'É o que você recebeu no mês menos o que gastou. O cartão fica azul quando sobrou dinheiro e vermelho quando saiu mais do que entrou.',
      },
      {
        titulo: 'Compra parcelada',
        texto: 'Entra inteira no mês em que você comprou, porque foi quando você decidiu gastar. Já o saldo só cai quando você paga cada fatura.',
      },
      {
        titulo: 'Patrimônio',
        texto: 'Soma o dinheiro que você tem hoje com os bens que cadastrou (carro, imóvel, investimentos). Faturas e boletos que ainda não venceram aparecem logo abaixo.',
      },
      {
        titulo: 'Card de dica',
        texto: 'Aparece depois de 30 dias de uso. Mostra quanto você gasta por mês no hábito que está trabalhando e quanto isso acelera a sua meta se você gastar um pouco menos.',
      },
      {
        titulo: 'Para lançar um gasto',
        texto: 'Toque no botão + no meio da barra de baixo.',
      },
    ],
  },
  novaTransacao: {
    titulo: 'Lançar receita ou despesa',
    itens: [
      { titulo: 'Valor', texto: 'Digite só os números. Para R$ 25,90, digite 2590.' },
      {
        titulo: 'Forma de pagamento',
        texto: 'Pix, débito e dinheiro saem do saldo na hora. No cartão de crédito, o valor sai quando você paga a fatura. No boleto, sai no dia do vencimento.',
      },
      {
        titulo: 'Parcelas',
        texto: 'No crédito e no boleto dá para parcelar. O app divide o valor e coloca cada parcela na fatura ou no vencimento certo.',
      },
      {
        titulo: 'Categoria',
        texto: 'Quanto mais certa a categoria, melhores ficam as dicas e os desafios. Se faltar alguma, crie em Categorias, no menu.',
      },
    ],
  },
} satisfies Record<string, Ajuda>

export type TelaComAjuda = keyof typeof AJUDA
