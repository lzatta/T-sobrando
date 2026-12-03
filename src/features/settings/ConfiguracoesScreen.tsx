import { Text, View } from 'react-native'
import { Card } from '../../components/Card'
import { ChipsDeOpcao } from '../../components/ChipsDeOpcao'
import { IconeRedondo } from '../../components/IconeRedondo'
import { useSession } from '../../stores/AuthContext'
import { useTema, type PreferenciaDeTema } from '../../stores/TemaContext'

const OPCOES_DE_TEMA: { value: PreferenciaDeTema; label: string; icone: 'sunny-outline' | 'moon-outline' | 'contrast-outline' }[] = [
  { value: 'claro', label: 'Claro', icone: 'sunny-outline' },
  { value: 'escuro', label: 'Escuro', icone: 'moon-outline' },
  { value: 'automatico', label: 'Igual ao aparelho', icone: 'contrast-outline' },
]

export function ConfiguracoesScreen() {
  const { session } = useSession()
  const { preferencia, mudarPreferencia } = useTema()

  return (
    <View className="flex-1 gap-16 bg-background px-16 pt-16 dark:bg-background-dark">
      <Card className="flex-row items-center gap-12">
        <IconeRedondo nome="person-outline" />
        <View className="flex-1 gap-4">
          <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">Conta</Text>
          <Text className="text-text-primary dark:text-text-primary-dark">{session?.user.email}</Text>
        </View>
      </Card>

      <Card className="gap-12">
        <Text className="font-bold text-text-primary dark:text-text-primary-dark">Aparência</Text>
        <ChipsDeOpcao opcoes={OPCOES_DE_TEMA} valor={preferencia} onChange={mudarPreferencia} />
      </Card>
    </View>
  )
}
