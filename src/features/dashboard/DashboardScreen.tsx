import { Link, useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native'
import { BarraPercentual } from '../../components/BarraPercentual'
import { BotaoAjuda } from '../../components/BotaoAjuda'
import { Card } from '../../components/Card'
import { FundoAurora } from '../../components/FundoAurora'
import { Icone } from '../../components/Icone'
import { IconeRedondo } from '../../components/IconeRedondo'
import { SegmentedToggle } from '../../components/SegmentedToggle'
import { iconeDaCategoria } from '../../constants/iconesCategorias'
import { formatarMoeda } from '../../utils/moeda'
import { AvisosDeVencimento } from '../cards/components/AvisosDeVencimento'
import { useEvolucao } from '../gamification/useEvolucao'
import { InsightCard } from '../insights/components/InsightCard'
import { useInsight } from '../insights/useInsight'
import { AtalhosRapidos } from './components/AtalhosRapidos'
import { CartaoSobrando } from './components/CartaoSobrando'
import { useTelaLarga } from '../../hooks/useTelaLarga'
import { useDashboard } from './useDashboard'

function TituloDaSecao({ children }: { children: string }) {
  return <Text className="text-base font-bold text-text-primary dark:text-text-primary-dark">{children}</Text>
}

export function DashboardScreen() {
  const { resumo, isLoading, error } = useDashboard()
  const { insight, fracao, setFracao, simulacao } = useInsight()
  const { evolucao, carregar: carregarEvolucao } = useEvolucao()
  const [tipoDoTop, setTipoDoTop] = useState<'tudo' | 'receita' | 'despesa'>('tudo')
  const telaLarga = useTelaLarga()

  useFocusEffect(
    useCallback(() => {
      carregarEvolucao()
    }, [carregarEvolucao])
  )

  if (isLoading && !resumo) {
    return (
      <View className="flex-1 items-center justify-center bg-background dark:bg-background-dark">
        <ActivityIndicator />
      </View>
    )
  }

  return (
    // o degradê fica atrás da tela inteira (largura toda); só o conteúdo é centralizado no PC
    <View className="flex-1 bg-background dark:bg-background-dark">
      <FundoAurora />
      <ScrollView
        className="flex-1"
        contentContainerClassName={
          telaLarga ? 'w-full max-w-[1120px] self-center gap-24 px-32 pt-32 pb-48' : 'gap-24 px-16 pt-64 pb-48'
        }
      >
        <View className="flex-row items-center justify-between">
          <View className="gap-4">
            <Text className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">Olá!</Text>
            {evolucao ? (
              <Link href="/(app)/evolucao" asChild>
                <Pressable className="flex-row items-center gap-8 active:opacity-60">
                  <View className="flex-row items-center gap-4 rounded-full border border-border px-8 py-4 dark:border-white/10">
                    <Icone nome="star" tamanho={14} className="text-game dark:text-game-dark" />
                    <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                      Nível {evolucao.nivel}
                    </Text>
                  </View>
                  <View className="flex-row items-center gap-4 rounded-full border border-border px-8 py-4 dark:border-white/10">
                    <Icone nome="flame" tamanho={14} className="text-game dark:text-game-dark" />
                    <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                      {evolucao.sequenciaAtual === 1 ? '1 dia' : `${evolucao.sequenciaAtual} dias`}
                    </Text>
                  </View>
                </Pressable>
              </Link>
            ) : null}
          </View>
          <View className={telaLarga ? '' : 'mr-[56px]'}>
            <BotaoAjuda tela="dashboard" />
          </View>
        </View>

        {error ? <Text className="text-error">{error}</Text> : null}

        {resumo ? (
          <>
            <CartaoSobrando
              sobrou={resumo.sobrouDoMes}
              receitas={resumo.receitasDoMes}
              despesas={resumo.despesasDoMes}
              receitasMesAnterior={resumo.receitasMesAnterior}
              despesasMesAnterior={resumo.despesasMesAnterior}
            />
            <AtalhosRapidos />

            {/* no PC: coluna principal à esquerda e resumo à direita, como no Miro */}
            <View className={telaLarga ? 'flex-row items-start gap-24' : 'gap-24'}>
              <View className={telaLarga ? 'flex-[3] gap-24' : 'gap-24'}>
                {resumo.avisos.length > 0 ? (
                  <Link href="/(app)/cartoes" asChild>
                    <Pressable className="active:opacity-70">
                      <AvisosDeVencimento avisos={resumo.avisos} />
                    </Pressable>
                  </Link>
                ) : null}

                {insight && simulacao ? (
                  <InsightCard insight={insight} simulacao={simulacao} fracao={fracao} onChangeFracao={setFracao} />
                ) : null}

                <Link href="/(app)/patrimonio" asChild>
                  <Pressable className="active:opacity-70">
                    <Card className="flex-row items-center gap-12">
                      <IconeRedondo nome="wallet-outline" />
                      <View className="flex-1 gap-4">
                        <Text className="text-text-secondary dark:text-text-secondary-dark">Patrimônio</Text>
                        <Text className="text-xl font-bold text-text-primary dark:text-text-primary-dark">
                          {formatarMoeda(resumo.patrimonioTotal)}
                        </Text>
                        {resumo.aindaVaiSair > 0 ? (
                          <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                            Ainda vai sair {formatarMoeda(resumo.aindaVaiSair)} em faturas e boletos
                          </Text>
                        ) : null}
                      </View>
                      <Icone
                        nome="chevron-forward"
                        tamanho={20}
                        className="text-text-secondary dark:text-text-secondary-dark"
                      />
                    </Card>
                  </Pressable>
                </Link>
              </View>
              <View className={telaLarga ? 'flex-[2] gap-24' : 'gap-24'}>
                {resumo.topCategorias.length > 0 ? (
                  <View className="gap-12">
                    <TituloDaSecao>Para onde foi o dinheiro</TituloDaSecao>
                    <Card className="gap-16">
                      {resumo.topCategorias.map((item) => (
                        <View key={item.categoriaId} className="flex-row items-center gap-12">
                          <IconeRedondo nome={iconeDaCategoria(item.categoriaNome)} tom="neutro" />
                          <View className="flex-1 gap-4">
                            <View className="flex-row justify-between gap-8">
                              <Text className="flex-1 text-text-primary dark:text-text-primary-dark" numberOfLines={1}>
                                {item.categoriaNome}
                              </Text>
                              <Text className="font-semibold text-text-primary dark:text-text-primary-dark">
                                {formatarMoeda(item.valorTotal)}
                              </Text>
                            </View>
                            <BarraPercentual percentual={item.percentualDoPeriodo} tom="neutro" />
                            <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                              {item.percentualDoPeriodo.toFixed(0)}% dos gastos do mês
                            </Text>
                          </View>
                        </View>
                      ))}
                    </Card>
                  </View>
                ) : null}

                {resumo.topMovimentacoes.tudo.length > 0 ? (
                  <View className="gap-12">
                    <TituloDaSecao>Maiores movimentações</TituloDaSecao>
                    <SegmentedToggle
                      opcoes={[
                        { value: 'tudo', label: 'Tudo' },
                        { value: 'receita', label: 'Receitas' },
                        { value: 'despesa', label: 'Despesas' },
                      ]}
                      valor={tipoDoTop}
                      onChange={setTipoDoTop}
                    />
                    <Card className="gap-16">
                      {resumo.topMovimentacoes[tipoDoTop].length === 0 ? (
                        <Text className="text-center text-text-secondary dark:text-text-secondary-dark">
                          {tipoDoTop === 'receita' ? 'Nenhuma receita neste mês.' : 'Nenhuma despesa neste mês.'}
                        </Text>
                      ) : null}
                      {resumo.topMovimentacoes[tipoDoTop].map((item) => {
                        const receita = item.tipo === 'receita'
                        return (
                          <View key={item.id} className="flex-row items-center gap-12">
                            <IconeRedondo
                              nome={iconeDaCategoria(item.categoriaNome)}
                              tom={receita ? 'primary' : 'error'}
                            />
                            <Text className="flex-1 text-text-primary dark:text-text-primary-dark" numberOfLines={1}>
                              {item.descricao}
                            </Text>
                            <Text
                              className={`font-semibold ${receita ? 'text-success dark:text-success-dark' : 'text-error dark:text-error-dark'}`}
                            >
                              {receita ? '+' : '−'} {formatarMoeda(item.valor)}
                            </Text>
                          </View>
                        )
                      })}
                    </Card>
                  </View>
                ) : null}
              </View>
            </View>

            <Link href="/(app)/transacoes" asChild>
              <Pressable className="flex-row items-center justify-center gap-8 py-8 active:opacity-60">
                <Text className="font-semibold text-primary dark:text-primary-dark">Ver todas as transações</Text>
                <Icone nome="arrow-forward" tamanho={18} className="text-primary dark:text-primary-dark" />
              </Pressable>
            </Link>
          </>
        ) : null}
      </ScrollView>
    </View>
  )
}
