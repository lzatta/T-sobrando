import { Text, View } from 'react-native'
import { Icone } from '../../../components/Icone'
import { formatarMoeda } from '../../../utils/moeda'
import type { AvisoDeVencimento } from '../types'

export function AvisosDeVencimento({ avisos }: { avisos: AvisoDeVencimento[] }) {
  if (avisos.length === 0) return null

  return (
    <View className="gap-12 rounded-lg bg-warning-soft p-16 dark:bg-warning-soft-dark" style={{ borderCurve: 'continuous' }}>
      {avisos.map((aviso) => (
        <View key={aviso.chave} className="flex-row items-center gap-12">
          <Icone nome="alarm-outline" className="text-warning" />
          <Text className="flex-1 text-text-primary dark:text-text-primary-dark">{aviso.texto}</Text>
          <Text className="font-semibold text-text-primary dark:text-text-primary-dark">{formatarMoeda(aviso.valor)}</Text>
        </View>
      ))}
    </View>
  )
}
