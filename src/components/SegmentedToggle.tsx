import { Pressable, Text, View } from 'react-native'

type Opcao<T extends string> = { value: T; label: string }

type SegmentedToggleProps<T extends string> = {
  opcoes: Opcao<T>[]
  valor: T
  onChange: (value: T) => void
}

export function SegmentedToggle<T extends string>({ opcoes, valor, onChange }: SegmentedToggleProps<T>) {
  return (
    <View className="flex-row gap-4 rounded-full bg-border p-4 dark:bg-border-dark">
      {opcoes.map((opcao) => {
        const selecionada = valor === opcao.value
        return (
          <Pressable
            key={opcao.value}
            onPress={() => onChange(opcao.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: selecionada }}
            className={`flex-1 items-center rounded-full py-8 ${selecionada ? 'bg-surface dark:bg-surface-dark' : ''}`}
          >
            <Text
              className={
                selecionada
                  ? 'font-semibold text-text-primary dark:text-text-primary-dark'
                  : 'text-text-secondary dark:text-text-secondary-dark'
              }
            >
              {opcao.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
