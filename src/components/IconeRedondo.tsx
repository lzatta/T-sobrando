import { View } from 'react-native'
import { Icone, type NomeIcone } from './Icone'

const TONS = {
  primary: { fundo: 'bg-primary-soft dark:bg-primary-soft-dark', cor: 'text-primary dark:text-primary-dark' },
  success: { fundo: 'bg-success-soft dark:bg-success-soft-dark', cor: 'text-success dark:text-success-dark' },
  error: { fundo: 'bg-error-soft dark:bg-error-soft-dark', cor: 'text-error dark:text-error-dark' },
  warning: { fundo: 'bg-warning-soft dark:bg-warning-soft-dark', cor: 'text-warning' },
  game: { fundo: 'bg-game-soft dark:bg-game-soft-dark', cor: 'text-game dark:text-game-dark' },
  // sem significado financeiro: não compete com receita, despesa ou alerta
  neutro: { fundo: 'bg-border/60 dark:bg-white/5', cor: 'text-text-secondary dark:text-text-secondary-dark' },
} as const

type IconeRedondoProps = {
  nome: NomeIcone
  tom?: keyof typeof TONS
  tamanho?: 'md' | 'lg'
}

export function IconeRedondo({ nome, tom = 'primary', tamanho = 'md' }: IconeRedondoProps) {
  const caixa = tamanho === 'lg' ? 'h-[48px] w-[48px]' : 'h-[40px] w-[40px]'
  return (
    <View className={`${caixa} items-center justify-center rounded-full ${TONS[tom].fundo}`}>
      <Icone nome={nome} tamanho={tamanho === 'lg' ? 24 : 20} className={TONS[tom].cor} />
    </View>
  )
}
