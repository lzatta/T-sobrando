import { Text, View } from 'react-native'
import { Card } from '../../../components/Card'
import { formatarMoeda } from '../../../utils/moeda'
import type { AvisoDeVencimento } from '../types'

export function AvisosDeVencimento({ avisos }: { avisos: AvisoDeVencimento[] }) {
  if (avisos.length === 0) return null

  return (
    <Card className="gap-8">
      {avisos.map((aviso) => (
        <View key={aviso.chave} className="flex-row justify-between gap-12">
          <Text className="flex-1 text-text-primary dark:text-text-primary-dark">{aviso.texto}</Text>
          <Text className="font-semibold text-text-primary dark:text-text-primary-dark">{formatarMoeda(aviso.valor)}</Text>
        </View>
      ))}
    </Card>
  )
}
