import { ActivityIndicator, Pressable, Text, type PressableProps } from 'react-native'

type ButtonProps = PressableProps & {
  label: string
  variant?: 'primary' | 'secondary'
  loading?: boolean
}

export function Button({ label, variant = 'primary', loading = false, disabled, ...props }: ButtonProps) {
  const isPrimary = variant === 'primary'
  const isDisabled = disabled || loading

  return (
    <Pressable
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: loading }}
      className={`items-center justify-center rounded px-16 py-12 active:opacity-70 ${
        isPrimary
          ? 'bg-primary dark:bg-primary-dark'
          : 'border border-border bg-surface dark:border-border-dark dark:bg-surface-dark'
      } ${isDisabled ? 'opacity-50' : ''}`}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? '#FFFFFF' : '#0A6CB0'} />
      ) : (
        <Text
          className={
            isPrimary
              ? 'font-semibold text-surface dark:text-background-dark'
              : 'font-semibold text-primary dark:text-primary-dark'
          }
        >
          {label}
        </Text>
      )}
    </Pressable>
  )
}
