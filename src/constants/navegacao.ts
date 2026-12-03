import type { NomeIcone } from '../components/Icone'

export type ItemDeNavegacao = { href: string; label: string; icone: NomeIcone }

// as abas de baixo no celular; no PC entram no menu lateral fixo
export const NAVEGACAO_PRINCIPAL: ItemDeNavegacao[] = [
  { href: '/', label: 'Início', icone: 'home-outline' },
  { href: '/habitos', label: 'Hábitos', icone: 'leaf-outline' },
  { href: '/metas', label: 'Metas', icone: 'flag-outline' },
  { href: '/desafios', label: 'Desafios', icone: 'trophy-outline' },
]

export const NAVEGACAO_SECUNDARIA: ItemDeNavegacao[] = [
  { href: '/transacoes', label: 'Transações', icone: 'list-outline' },
  { href: '/cartoes', label: 'Cartões e boletos', icone: 'card-outline' },
  { href: '/dividas', label: 'Dívidas', icone: 'trending-down-outline' },
  { href: '/patrimonio', label: 'Patrimônio', icone: 'wallet-outline' },
  { href: '/extrato-instituicao', label: 'Extrato por banco', icone: 'business-outline' },
  { href: '/categorias', label: 'Categorias', icone: 'pricetags-outline' },
  { href: '/evolucao', label: 'Sua evolução', icone: 'ribbon-outline' },
]

export const NAVEGACAO_CONTA: ItemDeNavegacao = { href: '/configuracoes', label: 'Configurações', icone: 'settings-outline' }
