import { useRouter } from 'expo-router'
import { Pressable, Text, View } from 'react-native'
import { Card } from '../../../components/Card'
import { Icone, type NomeIcone } from '../../../components/Icone'
import { RotuloPequeno } from '../../../components/RotuloPequeno'

const ATALHOS: { rota: string; rotulo: string; icone: NomeIcone }[] = [
  { rota: '/nova-transacao', rotulo: 'Lançar', icone: 'add' },
  { rota: '/cartoes', rotulo: 'Cartões', icone: 'card-outline' },
  { rota: '/dividas', rotulo: 'Dívidas', icone: 'trending-down-outline' },
  { rota: '/metas', rotulo: 'Metas', icone: 'flag-outline' },
  { rota: '/transacoes', rotulo: 'Extrato', icone: 'list-outline' },
  { rota: '/patrimonio', rotulo: 'Patrimônio', icone: 'wallet-outline' },
  { rota: '/desafios', rotulo: 'Desafios', icone: 'trophy-outline' },
  { rota: '/evolucao', rotulo: 'Evolução', icone: 'ribbon-outline' },
]

export function AtalhosRapidos() {
  const router = useRouter()

  return (
    <Card className="gap-16">
      <RotuloPequeno>Atalhos</RotuloPequeno>
      <View className="flex-row flex-wrap gap-y-16">
        {ATALHOS.map((atalho) => (
          <Pressable
            key={atalho.rota}
            onPress={() => router.push(atalho.rota as never)}
            accessibilityRole="button"
            className="w-1/4 items-center gap-8"
          >
            {({ pressed }) => (
              <>
                <View
                  className={`h-[48px] w-[48px] items-center justify-center rounded-full border ${
                    pressed
                      ? 'border-primary bg-primary/10 dark:border-primary-dark dark:bg-primary-dark/15'
                      : 'border-border dark:border-white/10'
                  }`}
                >
                  <Icone
                    nome={atalho.icone}
                    tamanho={22}
                    className={
                      pressed ? 'text-primary dark:text-primary-dark' : 'text-text-secondary dark:text-text-secondary-dark'
                    }
                  />
                </View>
                <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">{atalho.rotulo}</Text>
              </>
            )}
          </Pressable>
        ))}
      </View>
    </Card>
  )
}
