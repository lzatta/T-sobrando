import { Text, TextInput, View, type TextInputProps } from 'react-native'

type InputProps = TextInputProps & {
  label: string
  error?: string
}

export function Input({ label, error, ...props }: InputProps) {
  return (
    <View className="gap-8">
      <Text className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark">{label}</Text>
      <TextInput
        className={`rounded border bg-surface px-16 py-12 text-base text-text-primary dark:bg-surface-dark dark:text-text-primary-dark ${
          error ? 'border-error' : 'border-border dark:border-border-dark'
        }`}
        placeholderTextColor="#93A4B8"
        {...props}
      />
      {error ? <Text className="text-error">{error}</Text> : null}
    </View>
  )
}
