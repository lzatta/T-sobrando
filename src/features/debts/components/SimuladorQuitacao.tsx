import { useState } from 'react'
import { Text, View } from 'react-native'
import { ChipsDeOpcao } from '../../../components/ChipsDeOpcao'
import { Input } from '../../../components/Input'
import { mesEAno, paraDataISO } from '../../../utils/data'
import { formatarMoeda } from '../../../utils/moeda'
import { simularQuitacao } from '../calcularDivida'
import type { Divida } from '../types'

type SimuladorQuitacaoProps = {
  divida: Divida
  parcelasQueFaltam: number
}

function opcoesDeQuantidade(restantes: number) {
  const atalhos = [3, 6, 12].filter((quantidade) => quantidade < restantes)
  return [
    ...atalhos.map((quantidade) => ({ value: String(quantidade), label: `${quantidade} parcelas` })),
    { value: String(restantes), label: 'Quitar tudo' },
  ]
}

export function SimuladorQuitacao({ divida, parcelasQueFaltam }: SimuladorQuitacaoProps) {
  const [juros, setJuros] = useState(divida.taxa_juros_mensal === null ? '' : String(divida.taxa_juros_mensal).replace('.', ','))
  const [quantidade, setQuantidade] = useState(String(parcelasQueFaltam))

  const taxa = Number(juros.replace(',', '.'))
  const taxaValida = juros.trim() !== '' && Number.isFinite(taxa) && taxa >= 0
  const resultado = taxaValida ? simularQuitacao(divida, taxa, Number(quantidade), paraDataISO(new Date())) : null
  const quitaTudo = resultado ? resultado.parcelasAdiantadas >= parcelasQueFaltam : false

  return (
    <View className="gap-12 rounded bg-background p-12 dark:bg-background-dark">
      <Text className="font-bold text-text-primary dark:text-text-primary-dark">Simular quitação</Text>
      <Input
        label="Juros ao mês, em %"
        placeholder="Está no contrato, ex.: 1,99"
        keyboardType="decimal-pad"
        value={juros}
        onChangeText={setJuros}
      />
      <ChipsDeOpcao label="Quantas parcelas adiantar?" opcoes={opcoesDeQuantidade(parcelasQueFaltam)} valor={quantidade} onChange={setQuantidade} />

      {!resultado ? (
        <Text className="text-sm text-text-secondary dark:text-text-secondary-dark">
          Coloque os juros do contrato para ver quanto você economiza adiantando parcelas.
        </Text>
      ) : resultado.economia <= 0 ? (
        <Text className="text-sm text-text-secondary dark:text-text-secondary-dark">
          Sem juros, adiantar não dá desconto: você paga {formatarMoeda(resultado.valorHoje)} hoje pelas mesmas parcelas.
        </Text>
      ) : (
        <View className="gap-4">
          <Text className="text-text-primary dark:text-text-primary-dark">
            Pagando <Text className="font-bold">{formatarMoeda(resultado.valorHoje)}</Text> hoje, você{' '}
            {quitaTudo ? 'quita a dívida' : `adianta as últimas ${resultado.parcelasAdiantadas} parcelas`} e economiza{' '}
            <Text className="font-bold text-success dark:text-success-dark">{formatarMoeda(resultado.economia)}</Text> de juros.
          </Text>
          {!quitaTudo ? (
            <Text className="text-sm text-text-secondary dark:text-text-secondary-dark">
              A dívida passa a terminar em {mesEAno(resultado.novaQuitacao)}, {resultado.mesesAMenos} meses antes.
            </Text>
          ) : null}
          <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
            O desconto por adiantar parcelas é seu direito pelo Código de Defesa do Consumidor. Peça ao banco o valor exato.
          </Text>
        </View>
      )}
    </View>
  )
}
