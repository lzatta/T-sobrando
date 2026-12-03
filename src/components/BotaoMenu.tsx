import { Pressable } from 'react-native'
import { useMenuLateral } from '../stores/MenuLateralContext'
import { Icone } from './Icone'

export function BotaoMenu() {
  const { abrir } = useMenuLateral()

  return (
    <Pressable onPress={abrir} hitSlop={12} accessibilityRole="button" accessibilityLabel="Abrir menu" className="active:opacity-60">
      <Icone nome="menu" tamanho={28} />
    </Pressable>
  )
}
