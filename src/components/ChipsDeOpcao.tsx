import { Pressable, Text, View } from 'react-native'
import { Icone, type NomeIcone } from './Icone'

type Opcao<T extends string> = { value: T; label: string; icone?: NomeIcone }

type ChipsDeOpcaoProps<T extends string> = {
  label?: string
  opcoes: readonly Opcao<T>[]
  valor: T
  onChange: (valor: T) => void
}

export function ChipsDeOpcao<T extends string>({ label, opcoes, valor, onChange }: ChipsDeOpcaoProps<T>) {
  return (
    <View className="gap-8">
      {label ? (
        <Text className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark">{label}</Text>
      ) : null}
      <View className="flex-row flex-wrap gap-8">
        {opcoes.map((opcao) => {
          const selecionada = opcao.value === valor
          return (
            <Pressable
              key={opcao.value}
              onPress={() => onChange(opcao.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: selecionada }}
              className={`flex-row items-center gap-8 rounded-full border px-16 py-8 active:opacity-70 ${
                selecionada
                  ? 'border-primary bg-primary dark:border-primary-dark dark:bg-primary-dark'
                  : 'border-border bg-surface dark:border-border-dark dark:bg-surface-dark'
              }`}
            >
              {opcao.icone ? (
                <Icone
                  nome={opcao.icone}
                  tamanho={18}
                  className={selecionada ? 'text-surface dark:text-background-dark' : 'text-text-secondary dark:text-text-secondary-dark'}
                />
              ) : null}
              <Text
                className={
                  selecionada
                    ? 'font-semibold text-surface dark:text-background-dark'
                    : 'text-text-primary dark:text-text-primary-dark'
                }
              >
                {opcao.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
