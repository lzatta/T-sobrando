import { View, type ViewProps } from 'react-native'
import { useTemaEscuro } from '../hooks/useTemaEscuro'
import { fundoDegrade } from '../utils/degrade'

// "vidro": no escuro, um reflexo azulado no canto de cima e borda fina de luz
const REFLEXO_DO_VIDRO = 'linear-gradient(155deg, rgba(77, 168, 255, 0.12) 0%, rgba(77, 168, 255, 0.02) 45%, rgba(0, 0, 0, 0) 100%)'

export function Card({ className = '', style, ...props }: ViewProps) {
  const escuro = useTemaEscuro()

  return (
    <View
      className={`rounded-lg border border-border bg-surface p-16 dark:border-white/10 dark:bg-surface-dark ${className}`}
      style={[
        { borderCurve: 'continuous', boxShadow: escuro ? '0 10px 30px rgba(0, 0, 0, 0.35)' : '0 2px 10px rgba(11, 36, 64, 0.06)' },
        escuro ? fundoDegrade(REFLEXO_DO_VIDRO) : null,
        style,
      ]}
      {...props}
    />
  )
}
