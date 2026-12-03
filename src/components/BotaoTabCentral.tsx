import type { BottomTabBarButtonProps } from 'expo-router/js-tabs'
import { useRouter } from 'expo-router'
import { Pressable } from 'react-native'
import { Icone } from './Icone'

export function BotaoTabCentral(_props: BottomTabBarButtonProps) {
  const router = useRouter()

  return (
    <Pressable
      onPress={() => router.push('/(app)/nova-transacao')}
      accessibilityRole="button"
      accessibilityLabel="Nova transação"
      className="-top-16 h-[60px] w-[60px] items-center justify-center self-center rounded-full bg-primary active:opacity-80 dark:bg-primary-dark"
      style={{ boxShadow: '0 4px 12px rgba(10, 108, 176, 0.35)' }}
    >
      <Icone nome="add" tamanho={32} className="text-surface dark:text-background-dark" />
    </Pressable>
  )
}
