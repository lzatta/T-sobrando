import { Text, View } from 'react-native'
import { Card } from '../../components/Card'
import { IconeRedondo } from '../../components/IconeRedondo'
import { useSession } from '../../stores/AuthContext'

export function ConfiguracoesScreen() {
  const { session } = useSession()

  return (
    <View className="flex-1 gap-16 bg-background px-16 pt-16 dark:bg-background-dark">
      <Card className="flex-row items-center gap-12">
        <IconeRedondo nome="person-outline" />
        <View className="flex-1 gap-4">
          <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">Conta</Text>
          <Text className="text-text-primary dark:text-text-primary-dark">{session?.user.email}</Text>
        </View>
      </Card>
    </View>
  )
}
