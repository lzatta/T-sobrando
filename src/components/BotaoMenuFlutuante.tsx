import { Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useMenuLateral } from '../stores/MenuLateralContext'
import { Icone } from './Icone'

// fica preso no canto de cima e acompanha a rolagem, para abrir o menu de qualquer ponto da tela
export function BotaoMenuFlutuante() {
  const { abrir } = useMenuLateral()
  const { top } = useSafeAreaInsets()

  return (
    <Pressable
      onPress={abrir}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel="Abrir menu"
      className="absolute right-16 h-[48px] w-[48px] items-center justify-center rounded-full bg-surface active:opacity-70 dark:bg-surface-dark"
      style={{ top: top + 12, boxShadow: '0 2px 10px rgba(11, 36, 64, 0.18)', zIndex: 10 }}
    >
      <Icone nome="menu" tamanho={24} />
    </Pressable>
  )
}
