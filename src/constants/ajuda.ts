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
  metas: {
    titulo: 'Suas metas',
    itens: [
      { titulo: 'Para que servem', texto: 'Meta é o motivo para guardar dinheiro: uma viagem, a reserva de emergência, o carro. Com um objetivo claro, fica mais fácil dizer não para o gasto do impulso.' },
      { titulo: 'Aportar', texto: 'Quando separar dinheiro para a meta, toque em Aportar e diga quanto. A barra mostra quanto já foi e quanto falta.' },
      { titulo: 'Ordem das metas', texto: 'Use as setas para colocar a meta mais importante no topo. As dicas do Início usam a primeira da lista.' },
      { titulo: 'Filtros', texto: 'Em andamento, concluídas e vencidas. Vencida é a meta que passou do prazo sem fechar.' },
    ],
  },
  desafios: {
    titulo: 'Seu desafio',
    itens: [
      { titulo: 'Como funciona', texto: 'O desafio pega o primeiro hábito da sua lista em Hábitos e propõe trocar pelo substituto. Um desafio por vez.' },
      { titulo: 'Desafio de gasto', texto: 'Quando o hábito tem uma categoria (delivery, por exemplo), o app acompanha sozinho: dia sem gasto nessa categoria conta como cumprido.' },
      { titulo: 'Desafio de comportamento', texto: 'Quando não dá para medir pelos gastos, você marca todo dia se conseguiu ou não. Errar um dia zera só a sequência, nunca a consistência.' },
      { titulo: 'Sequência e consistência', texto: 'Sequência são os dias seguidos cumpridos. Consistência é quanto do tempo total você cumpriu. A consistência é a que mais importa.' },
      { titulo: 'Hábito consolidado', texto: 'Depois de 21 dias o app pergunta se o hábito já ficou automático. Se ficou, ele vai para a lista de consolidados e vale XP.' },
    ],
  },
  habitos: {
    titulo: 'Seus hábitos',
    itens: [
      { titulo: 'De onde vem a lista', texto: 'Das suas respostas na triagem. Para cada hábito que pesa no bolso, o app sugere um substituto que dá uma recompensa parecida e custa menos.' },
      { titulo: 'Gatilho e recompensa', texto: 'Gatilho é o que dispara o hábito (tédio, cansaço, um lugar). Recompensa é o que você ganha com ele. Trocar o hábito mantendo a recompensa é o que faz a troca durar.' },
      { titulo: 'Ordem', texto: 'Use as setas para colocar no topo o hábito que você quer mudar primeiro. O próximo desafio sai do primeiro da lista.' },
      { titulo: 'Recalcular perfil', texto: 'Gera uma lista nova a partir da triagem. A ordem que você arrumou se perde, mas o desafio que já está rodando continua.' },
    ],
  },
  transacoes: {
    titulo: 'Suas transações',
    itens: [
      { titulo: 'O que aparece aqui', texto: 'Tudo o que você lançou, do mais novo para o mais antigo. Compra parcelada aparece uma vez só, com o valor total.' },
      { titulo: 'Excluir', texto: 'Excluir uma compra parcelada apaga todas as parcelas dela. O app pede confirmação antes.' },
    ],
  },
  cartoes: {
    titulo: 'Cartões e boletos',
    itens: [
      { titulo: 'Cadastre o cartão', texto: 'Com o dia que a fatura fecha e o dia que vence, o app sabe em qual fatura cai cada compra no crédito.' },
      { titulo: 'Paguei', texto: 'Quando pagar a fatura, toque em Paguei. Só então o valor sai do seu saldo, igual acontece no banco.' },
      { titulo: 'Boletos', texto: 'Parcela de boleto sai do saldo sozinha no dia do vencimento. Aqui aparecem os que vencem nos próximos 60 dias.' },
      { titulo: 'Simular compra', texto: 'Antes de parcelar, coloque o valor e as parcelas para ver como ficam as próximas faturas.' },
      { titulo: 'Avisos', texto: 'Fatura ou boleto que vence em até 3 dias aparece em amarelo aqui e no Início.' },
    ],
  },
  dividas: {
    titulo: 'Suas dívidas',
    itens: [
      { titulo: 'O que cadastrar aqui', texto: 'Empréstimos e financiamentos: o valor de cada parcela, quantas são, quantas já pagou e quando vence a primeira. Compra no cartão e boleto parcelado ficam em Cartões e boletos.' },
      { titulo: 'Paguei a parcela', texto: 'Toque quando pagar. A parcela sai do seu saldo e aparece nas transações, e a dívida diminui ao mesmo tempo.' },
      { titulo: 'Patrimônio', texto: 'O que falta pagar é descontado do seu patrimônio. É o quanto você tem de verdade depois de pagar tudo o que deve.' },
      { titulo: 'Simular quitação', texto: 'Com os juros ao mês do contrato, o app mostra quanto você paga hoje para adiantar parcelas ou quitar tudo, e quanto economiza de juros. Adiantar as últimas parcelas é o que mais tira juros.' },
    ],
  },
  patrimonio: {
    titulo: 'Seu patrimônio',
    itens: [
      { titulo: 'Total', texto: 'Soma o saldo das suas transações com os bens que você cadastrar aqui.' },
      { titulo: 'Bens', texto: 'Imóvel, veículo, investimentos. Use o valor que você venderia hoje, não o que pagou.' },
      { titulo: 'Saldo', texto: 'Receitas menos o que já saiu de fato. Compra no crédito só entra quando a fatura é paga.' },
      { titulo: 'Dívidas', texto: 'O que falta pagar de empréstimos e financiamentos é descontado do total. Cadastre em Dívidas, no menu.' },
    ],
  },
  evolucao: {
    titulo: 'Sua evolução',
    itens: [
      { titulo: 'XP', texto: 'Você ganha XP por atitudes, não por quantidade: registrar as finanças no dia, cumprir o desafio, pagar a fatura em dia, fechar o mês no azul.' },
      { titulo: 'Nível', texto: 'Cada nível pede um pouco mais de XP que o anterior. A barra mostra quanto falta para o próximo.' },
      { titulo: 'Sequência', texto: 'Dias seguidos em que você registrou algo ou fez check-in. Ela só quebra quando o dia termina sem nada.' },
      { titulo: 'Conquistas', texto: 'Marcos do caminho, como a primeira meta ou um mês no azul. As apagadas ainda vão chegar.' },
    ],
  },
  categorias: {
    titulo: 'Categorias',
    itens: [
      { titulo: 'Para que servem', texto: 'Mostram para onde vai o dinheiro. Quanto mais certa a categoria do gasto, melhores ficam as dicas e os desafios.' },
      { titulo: 'Criar a sua', texto: 'Se faltar alguma, crie aqui. Ela aparece na hora de lançar a transação.' },
    ],
  },
  extrato: {
    titulo: 'Extrato por banco',
    itens: [
      { titulo: 'O que mostra', texto: 'Quanto sobrou em cada banco, somando o que entrou e tirando o que saiu por ele.' },
      { titulo: 'Crédito', texto: 'Compra no cartão de crédito só conta depois que a fatura é paga.' },
    ],
  },
} satisfies Record<string, Ajuda>

export type TelaComAjuda = keyof typeof AJUDA
