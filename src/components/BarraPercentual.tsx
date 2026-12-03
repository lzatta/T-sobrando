import { View } from 'react-native'

type BarraPercentualProps = {
  percentual: number
  tom?: 'primary' | 'game' | 'neutro'
}

export function BarraPercentual({ percentual, tom = 'primary' }: BarraPercentualProps) {
  const largura = Math.min(Math.max(percentual, 0), 100)
  const cor =
    tom === 'game'
      ? 'bg-game dark:bg-game-dark'
      : tom === 'neutro'
        ? 'bg-text-secondary dark:bg-text-secondary-dark'
        : 'bg-primary dark:bg-primary-dark'

  return (
    <View
      className="h-8 overflow-hidden rounded-full bg-border dark:bg-border-dark"
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(largura) }}
    >
      <View className={`h-8 rounded-full ${cor}`} style={{ width: `${largura}%` }} />
    </View>
  )
}
