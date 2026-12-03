import { Text, View } from 'react-native'
import { CampoMonetario } from '../../../components/CampoMonetario'
import { Card } from '../../../components/Card'
import { Input } from '../../../components/Input'
import { SeletorModal } from '../../../components/SeletorModal'
import { mesEAno } from '../../../utils/data'
import { formatarMoeda } from '../../../utils/moeda'
import type { Cartao, Fatura } from '../types'
import { useSimulacaoCompra } from '../useSimulacaoCompra'

type SimulacaoCompraProps = {
  cartoes: Cartao[]
  faturas: Fatura[]
}

export function SimulacaoCompra({ cartoes, faturas }: SimulacaoCompraProps) {
  const { cartao, setCartaoId, valor, setValor, parcelas, setParcelas, meses } = useSimulacaoCompra(cartoes, faturas)

  return (
    <Card className="gap-12">
      <Text className="font-semibold text-text-primary dark:text-text-primary-dark">Simular uma compra parcelada</Text>
      {cartoes.length > 1 ? (
        <SeletorModal
          label="Cartão"
          opcoes={cartoes.map((item) => ({ value: item.id, label: item.nome }))}
          valor={cartao?.id}
          onChange={setCartaoId}
        />
      ) : null}
      <View className="flex-row gap-12">
        <View className="flex-1">
          <CampoMonetario label="Valor da compra" value={valor} onChangeValue={setValor} />
        </View>
        <View className="w-[96px]">
          <Input label="Parcelas" keyboardType="number-pad" value={parcelas} onChangeText={setParcelas} />
        </View>
      </View>

      {meses.length > 0 ? (
        <View className="gap-4">
          <Text className="text-text-secondary dark:text-text-secondary-dark">Como ficam as próximas faturas:</Text>
          {meses.map((mes) => (
            <View key={mes.vencimento} className="flex-row justify-between">
              <Text className="text-text-primary dark:text-text-primary-dark">{mesEAno(mes.vencimento)}</Text>
              <Text className="text-text-primary dark:text-text-primary-dark">
                {formatarMoeda(mes.atual)} → {formatarMoeda(mes.comACompra)}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </Card>
  )
}
