import { Pressable, Text } from 'react-native'

type OpcaoCardProps = {
  label: string
  selected: boolean
  onPress: () => void
}

export function OpcaoCard({ label, selected, onPress }: OpcaoCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      className={`rounded border p-16 active:opacity-70 ${
        selected
          ? 'border-primary bg-primary-soft dark:border-primary-dark dark:bg-primary-soft-dark'
          : 'border-border bg-surface dark:border-border-dark dark:bg-surface-dark'
      }`}
    >
      <Text
        className={
          selected
            ? 'font-semibold text-primary dark:text-primary-dark'
            : 'text-text-primary dark:text-text-primary-dark'
        }
      >
        {label}
      </Text>
    </Pressable>
  )
}
