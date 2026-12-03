import { Text } from 'react-native'

export function RotuloPequeno({ children, className = '' }: { children: string; className?: string }) {
  return (
    <Text
      className={`text-xs font-semibold uppercase tracking-widest text-text-secondary dark:text-text-secondary-dark ${className}`}
    >
      {children}
    </Text>
  )
}
