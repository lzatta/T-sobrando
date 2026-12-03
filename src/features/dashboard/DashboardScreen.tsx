import { Link } from 'expo-router'
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native'
import { BarraPercentual } from '../../components/BarraPercentual'
import { BotaoMenu } from '../../components/BotaoMenu'
import { Card } from '../../components/Card'
import { AvisosDeVencimento } from '../cards/components/AvisosDeVencimento'
import { InsightCard } from '../insights/components/InsightCard'
import { useInsight } from '../insights/useInsight'
import { formatarMoeda } from '../../utils/moeda'
import { useDashboard } from './useDashboard'

export function DashboardScreen() {
  const { resumo, isLoading, error } = useDashboard()
  const { insight, fracao, setFracao, simulacao } = useInsight()

  if (isLoading && !resumo) {
    return (
      <View className="flex-1 items-center justify-center bg-background dark:bg-background-dark">
        <ActivityIndicator />
      </View>
    )
  }

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-16 px-24 pt-64 pb-32"
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-2xl font-semibold text-text-primary dark:text-text-primary-dark">Dashboard</Text>
        <BotaoMenu />
      </View>

      {error ? <Text className="text-error">{error}</Text> : null}

      {resumo ? (
        <>
          {resumo.avisos.length > 0 ? (
            <Link href="/(app)/cartoes" asChild>
              <Pressable>
                <AvisosDeVencimento avisos={resumo.avisos} />
              </Pressable>
            </Link>
          ) : null}

          <Card>
            <Text className="text-text-secondary dark:text-text-secondary-dark">Tá sobrando este mês</Text>
            <Text
              className={`text-3xl font-semibold ${resumo.sobrouDoMes >= 0 ? 'text-success' : 'text-error'}`}
            >
              {formatarMoeda(resumo.sobrouDoMes)}
            </Text>
          </Card>

          {insight && simulacao ? (
            <InsightCard insight={insight} simulacao={simulacao} fracao={fracao} onChangeFracao={setFracao} />
          ) : null}

          <View className="flex-row gap-16">
            <Card className="flex-1">
              <Text className="text-text-secondary dark:text-text-secondary-dark">Receitas do mês</Text>
              <Text className="text-lg font-semibold text-success">{formatarMoeda(resumo.receitasDoMes)}</Text>
            </Card>
            <Card className="flex-1">
              <Text className="text-text-secondary dark:text-text-secondary-dark">Despesas do mês</Text>
              <Text className="text-lg font-semibold text-error">{formatarMoeda(resumo.despesasDoMes)}</Text>
            </Card>
          </View>

          <Card>
            <Text className="text-text-secondary dark:text-text-secondary-dark">Patrimônio total</Text>
            <Text className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
              {formatarMoeda(resumo.patrimonioTotal)}
            </Text>
            {resumo.aindaVaiSair > 0 ? (
              <Text className="text-text-secondary dark:text-text-secondary-dark">
                Ainda vai sair {formatarMoeda(resumo.aindaVaiSair)} em faturas e boletos
              </Text>
            ) : null}
          </Card>

          {resumo.topMovimentacoes.length > 0 && (
            <Card className="gap-12">
              <Text className="font-semibold text-text-primary dark:text-text-primary-dark">
                Top movimentações do mês
              </Text>
              {resumo.topMovimentacoes.map((item) => (
                <View key={item.id} className="gap-4">
                  <View className="flex-row justify-between">
                    <Text className="flex-1 text-text-primary dark:text-text-primary-dark" numberOfLines={1}>
                      {item.descricao}
                    </Text>
                    <Text className="text-text-secondary dark:text-text-secondary-dark">
                      {formatarMoeda(item.valor)} · {item.percentualDoPeriodo.toFixed(0)}%
                    </Text>
                  </View>
                  <BarraPercentual percentual={item.percentualDoPeriodo} />
                </View>
              ))}
            </Card>
          )}

          {resumo.topCategorias.length > 0 && (
            <Card className="gap-12">
              <Text className="font-semibold text-text-primary dark:text-text-primary-dark">
                Top categorias do mês
              </Text>
              {resumo.topCategorias.map((item) => (
                <View key={item.categoriaId} className="gap-4">
                  <View className="flex-row justify-between">
                    <Text className="text-text-primary dark:text-text-primary-dark">{item.categoriaNome}</Text>
                    <Text className="text-text-secondary dark:text-text-secondary-dark">
                      {formatarMoeda(item.valorTotal)} · {item.percentualDoPeriodo.toFixed(0)}%
                    </Text>
                  </View>
                  <BarraPercentual percentual={item.percentualDoPeriodo} />
                </View>
              ))}
            </Card>
          )}

          <Link href="/(app)/transacoes" className="text-center text-primary">
            Ver todas as transações
          </Link>
        </>
      ) : null}
    </ScrollView>
  )
}
