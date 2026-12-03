import { View, type ViewProps } from 'react-native'

const SOMBRA_SUAVE = '0 1px 3px rgba(16, 32, 26, 0.06)'

export function Card({ className = '', style, ...props }: ViewProps) {
  return (
    <View
      className={`rounded-lg bg-surface p-16 dark:bg-surface-dark ${className}`}
      style={[{ boxShadow: SOMBRA_SUAVE, borderCurve: 'continuous' }, style]}
      {...props}
    />
  )
}
