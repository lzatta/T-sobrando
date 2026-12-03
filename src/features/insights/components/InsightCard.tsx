import { Text, View } from 'react-native'
import { Icone } from '../../../components/Icone'
import { fundoDegrade } from '../../../utils/degrade'
import { SegmentedToggle } from '../../../components/SegmentedToggle'
import { formatarMoeda } from '../../../utils/moeda'
import type { FracaoTroca, Insight, Simulacao } from '../types'

const OPCOES_TROCA: { value: FracaoTroca; label: string }[] = [
  { value: '0.1', label: '−10%' },
  { value: '0.25', label: '−25%' },
  { value: '0.5', label: '−50%' },
]

const DESCRICAO_TROCA: Record<FracaoTroca, string> = {
  '0.1': '10% menos',
  '0.25': '25% menos',
  '0.5': 'metade',
}

function fraseDaMeta(insight: Insight) {
  if (!insight.meta) return `Em um ano, isso dá ${formatarMoeda(insight.mediaMensal * 12)}.`

  const percentual = insight.meta.percentualDoQueFaltaPorMes
  if (percentual >= 100) return `Um mês desse gasto já cobre o que falta para ${insight.meta.nome}.`

  const texto = percentual < 1 ? 'menos de 1%' : `${Math.round(percentual)}%`
  return `Se esse dinheiro fosse para ${insight.meta.nome}, cada mês cobriria ${texto} do que falta.`
}

function fraseDaSimulacao(insight: Insight, simulacao: Simulacao, fracao: FracaoTroca) {
  const sobra = `Gastando ${DESCRICAO_TROCA[fracao]} com ${insight.categoriaNome}, sobram ${formatarMoeda(simulacao.economiaMensal)} por mês.`
  if (!insight.meta || simulacao.mesesParaMeta === null) {
    return `${sobra} Em um ano, são ${formatarMoeda(simulacao.economiaMensal * 12)}.`
  }
  const prazo = simulacao.mesesParaMeta <= 1 ? 'já no próximo mês' : `em ${simulacao.mesesParaMeta} meses`
  return `${sobra} Guardando esse valor, ${insight.meta.nome} fica pronta ${prazo}.`
}

const DEGRADE_DA_DICA = 'linear-gradient(145deg, #0B2440 0%, #0A4F86 100%)'

type InsightCardProps = {
  insight: Insight
  simulacao: Simulacao
  fracao: FracaoTroca
  onChangeFracao: (fracao: FracaoTroca) => void
}

export function InsightCard({ insight, simulacao, fracao, onChangeFracao }: InsightCardProps) {
  return (
    // bloco escuro com brilho nos dois temas, como o card de "dica" da referência
    <View
      className="gap-16 rounded-lg border border-white/10 p-16"
      style={[
        { borderCurve: 'continuous', boxShadow: '0 12px 32px rgba(12, 192, 223, 0.18)' },
        fundoDegrade(DEGRADE_DA_DICA),
      ]}
    >
      <View className="gap-8">
        <View className="flex-row items-center gap-8">
          <View className="h-[32px] w-[32px] items-center justify-center rounded-full bg-warning-soft dark:bg-warning-soft-dark">
            <Icone nome="bulb" tamanho={18} className="text-warning" />
          </View>
          <Text className="flex-1 font-semibold text-white/70">
            Dica sobre {insight.habitoRuimNome.toLowerCase()}
          </Text>
        </View>
        <Text className="text-white">
          Em média, você gasta {formatarMoeda(insight.mediaMensal)} por mês com {insight.categoriaNome}.{' '}
          {fraseDaMeta(insight)}
        </Text>
      </View>

      <View className="gap-8">
        <Text className="font-semibold text-white">
          E se você colocasse em prática &quot;{insight.substitutoNome}&quot;?
        </Text>
        <SegmentedToggle opcoes={OPCOES_TROCA} valor={fracao} onChange={onChangeFracao} />
        <Text className="text-white">
          {fraseDaSimulacao(insight, simulacao, fracao)}
        </Text>
      </View>
    </View>
  )
}
