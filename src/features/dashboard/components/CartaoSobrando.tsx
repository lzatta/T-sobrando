import { Text, View } from 'react-native'
import { Icone } from '../../../components/Icone'
import { mesPorExtenso } from '../../../utils/data'
import { formatarMoeda } from '../../../utils/moeda'

// azul do logo para o ciano das faixas, como na apresentação
const DEGRADE_DA_MARCA = 'linear-gradient(135deg, #0A6CB0 0%, #0CC0DF 100%)'

type CartaoSobrandoProps = {
  sobrou: number
  receitas: number
  despesas: number
}

function fraseDoMes(sobrou: number, receitas: number, despesas: number) {
  if (receitas === 0 && despesas === 0) return 'Lance sua primeira receita ou despesa no botão + lá embaixo.'
  if (sobrou >= 0 && receitas > 0) return `Você guardou ${Math.round((sobrou / receitas) * 100)}% do que entrou neste mês.`
  return 'Saiu mais do que entrou até agora. Veja abaixo para onde foi o dinheiro.'
}

export function CartaoSobrando({ sobrou, receitas, despesas }: CartaoSobrandoProps) {
  const positivo = sobrou >= 0

  return (
    <View
      className={`gap-16 rounded-lg p-24 ${positivo ? 'bg-primary' : 'bg-error'}`}
      style={{ borderCurve: 'continuous', experimental_backgroundImage: positivo ? DEGRADE_DA_MARCA : undefined }}
    >
      <View className="gap-4">
        <Text className="text-surface/80">
          {positivo ? 'Tá sobrando' : 'Faltando'} em {mesPorExtenso(new Date())}
        </Text>
        <Text className="text-4xl font-bold text-surface" adjustsFontSizeToFit numberOfLines={1}>
          {formatarMoeda(Math.abs(sobrou))}
        </Text>
        <Text className="text-surface/90">{fraseDoMes(sobrou, receitas, despesas)}</Text>
      </View>

      <View className="flex-row gap-12">
        <View className="flex-1 flex-row items-center gap-8 rounded bg-surface/15 p-12">
          <Icone nome="arrow-down-circle" className="text-surface" />
          <View className="flex-1">
            <Text className="text-xs text-surface/80">Entrou</Text>
            <Text className="font-semibold text-surface" numberOfLines={1} adjustsFontSizeToFit>
              {formatarMoeda(receitas)}
            </Text>
          </View>
        </View>
        <View className="flex-1 flex-row items-center gap-8 rounded bg-surface/15 p-12">
          <Icone nome="arrow-up-circle" className="text-surface" />
          <View className="flex-1">
            <Text className="text-xs text-surface/80">Saiu</Text>
            <Text className="font-semibold text-surface" numberOfLines={1} adjustsFontSizeToFit>
              {formatarMoeda(despesas)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  )
}
