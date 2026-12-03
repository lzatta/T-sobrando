import type { BottomTabBarButtonProps } from 'expo-router/js-tabs'
import { useRouter } from 'expo-router'
import { Pressable, Text } from 'react-native'
import { useTelaLarga } from '../hooks/useTelaLarga'
import { Icone } from './Icone'

export function BotaoTabCentral(_props: BottomTabBarButtonProps) {
  const router = useRouter()
  const telaLarga = useTelaLarga()

  function abrir() {
    router.push('/(app)/nova-transacao')
  }

  // no menu lateral do PC o botão flutuante vira um botão "Lançar" normal
  if (telaLarga) {
    return (
      <Pressable
        onPress={abrir}
        accessibilityRole="button"
        className="mx-12 my-8 flex-row items-center justify-center gap-8 rounded-full bg-primary px-16 py-12 active:opacity-80 dark:bg-primary-dark"
      >
        <Icone nome="add" tamanho={22} className="text-surface dark:text-background-dark" />
        <Text className="font-semibold text-surface dark:text-background-dark">Lançar</Text>
      </Pressable>
    )
  }

  return (
    <Pressable
      onPress={abrir}
      accessibilityRole="button"
      accessibilityLabel="Nova transação"
      className="-top-16 h-[60px] w-[60px] items-center justify-center self-center rounded-full bg-primary active:opacity-80 dark:bg-primary-dark"
      style={{ boxShadow: '0 4px 12px rgba(10, 108, 176, 0.35)' }}
    >
      <Icone nome="add" tamanho={32} className="text-surface dark:text-background-dark" />
    </Pressable>
  )
}
