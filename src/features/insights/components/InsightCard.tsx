import { Text } from 'react-native'
import { Card } from '../../../components/Card'
import { formatarMoeda } from '../../../utils/moeda'
import type { Insight } from '../types'

function fraseDaMeta(insight: Insight) {
  if (!insight.meta) return `Em um ano, isso dá ${formatarMoeda(insight.mediaMensal * 12)}.`

  const percentual = insight.meta.percentualDoQueFaltaPorMes
  if (percentual >= 100) return `Um mês desse gasto já cobre o que falta para ${insight.meta.nome}.`

  const texto = percentual < 1 ? 'menos de 1%' : `${Math.round(percentual)}%`
  return `Se esse dinheiro fosse para ${insight.meta.nome}, cada mês cobriria ${texto} do que falta.`
}

export function InsightCard({ insight }: { insight: Insight }) {
  return (
    <Card className="gap-8">
      <Text className="text-text-secondary dark:text-text-secondary-dark">Sobre {insight.habitoRuimNome}</Text>
      <Text className="text-text-primary dark:text-text-primary-dark">
        Em média, você gasta {formatarMoeda(insight.mediaMensal)} por mês com {insight.categoriaNome}.{' '}
        {fraseDaMeta(insight)}
      </Text>
    </Card>
  )
}
