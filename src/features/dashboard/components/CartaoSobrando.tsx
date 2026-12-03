import { Text, View } from 'react-native'
import { Icone } from '../../../components/Icone'
import { mesPorExtenso } from '../../../utils/data'
import { DEGRADE_DA_MARCA, fundoDegrade } from '../../../utils/degrade'
import { formatarMoeda } from '../../../utils/moeda'

type CartaoSobrandoProps = {
  sobrou: number
  receitas: number
  despesas: number
  receitasMesAnterior: number
  despesasMesAnterior: number
}

// "% em relação ao período anterior" do wireframe; sem mês anterior não compara
function comparacao(atual: number, anterior: number) {
  if (anterior <= 0) return null
  const variacao = Math.round(((atual - anterior) / anterior) * 100)
  if (variacao === 0) return 'igual ao mês passado'
  return `${variacao > 0 ? '+' : ''}${variacao}% que o mês passado`
}

function fraseDoMes(sobrou: number, receitas: number, despesas: number) {
  if (receitas === 0 && despesas === 0) return 'Lance sua primeira receita ou despesa no botão + lá embaixo.'
  if (sobrou >= 0 && receitas > 0)
    return `Você guardou ${Math.round((sobrou / receitas) * 100)}% do que entrou neste mês.`
  return 'Saiu mais do que entrou até agora. Veja abaixo para onde foi o dinheiro.'
}

export function CartaoSobrando({
  sobrou,
  receitas,
  despesas,
  receitasMesAnterior,
  despesasMesAnterior,
}: CartaoSobrandoProps) {
  const comparacaoReceitas = comparacao(receitas, receitasMesAnterior)
  const comparacaoDespesas = comparacao(despesas, despesasMesAnterior)
  const positivo = sobrou >= 0

  return (
    <View
      className={`gap-16 rounded-lg p-24 ${positivo ? 'bg-primary' : 'bg-error'}`}
      style={[{ borderCurve: 'continuous' }, positivo ? fundoDegrade(DEGRADE_DA_MARCA) : null]}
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
            {comparacaoReceitas ? <Text className="text-xs text-surface/80">{comparacaoReceitas}</Text> : null}
          </View>
        </View>
        <View className="flex-1 flex-row items-center gap-8 rounded bg-surface/15 p-12">
          <Icone nome="arrow-up-circle" className="text-surface" />
          <View className="flex-1">
            <Text className="text-xs text-surface/80">Saiu</Text>
            <Text className="font-semibold text-surface" numberOfLines={1} adjustsFontSizeToFit>
              {formatarMoeda(despesas)}
            </Text>
            {comparacaoDespesas ? <Text className="text-xs text-surface/80">{comparacaoDespesas}</Text> : null}
          </View>
        </View>
      </View>
    </View>
  )
}
