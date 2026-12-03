import DateTimePicker from '@react-native-community/datetimepicker'
import { useState } from 'react'
import { Platform, Pressable, Text, View } from 'react-native'
import { Icone } from './Icone'

type SeletorDataProps = {
  label: string
  valor: Date
  onChange: (data: Date) => void
  minimumDate?: Date
  maximumDate?: Date
}

export function SeletorData({ label, valor, onChange, minimumDate, maximumDate }: SeletorDataProps) {
  const [aberto, setAberto] = useState(false)

  return (
    <View className="gap-8">
      <Text className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark">{label}</Text>

      <Pressable
        onPress={() => setAberto(true)}
        accessibilityRole="button"
        className="flex-row items-center gap-12 rounded border border-border bg-surface px-16 py-12 active:opacity-70 dark:border-border-dark dark:bg-surface-dark"
      >
        <Icone nome="calendar-outline" tamanho={20} className="text-primary dark:text-primary-dark" />
        <Text className="text-base text-text-primary dark:text-text-primary-dark">{valor.toLocaleDateString('pt-BR')}</Text>
      </Pressable>

      {aberto && (
        <DateTimePicker
          value={valor}
          mode="date"
          display="default"
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onChange={(_event, dataSelecionada) => {
            setAberto(Platform.OS === 'ios')
            if (dataSelecionada) onChange(dataSelecionada)
          }}
        />
      )}
    </View>
  )
}
