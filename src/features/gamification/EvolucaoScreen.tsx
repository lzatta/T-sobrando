import { useFocusEffect } from 'expo-router'
import { useCallback } from 'react'
import { ActivityIndicator, ScrollView, Text, View } from 'react-native'
import { Card } from '../../components/Card'
import { Icone, type NomeIcone } from '../../components/Icone'
import { IconeRedondo } from '../../components/IconeRedondo'
import { Sobrinha } from '../../components/Sobrinha'
import { DEGRADE_DO_JOGO, fundoDegrade } from '../../utils/degrade'
import { useTelaLarga } from '../../hooks/useTelaLarga'
import { useEvolucao } from './useEvolucao'

const ICONES_CONQUISTA: Record<string, NomeIcone> = {
  primeiro_registro: 'footsteps',
  sequencia_7: 'flame',
  sequencia_30: 'bonfire',
  primeira_meta: 'flag',
  meta_alcancada: 'trophy',
  primeiro_habito: 'leaf',
  fatura_em_dia: 'card',
  mes_no_azul: 'trending-up',
}

function dias(quantidade: number) {
  return quantidade === 1 ? '1 dia' : `${quantidade} dias`
}

export function EvolucaoScreen() {
  const { evolucao, error, carregar } = useEvolucao()
  const telaLarga = useTelaLarga()
  useFocusEffect(
    useCallback(() => {
      carregar()
    }, [carregar])
  )

  if (!evolucao) {
    return (
      <View className="flex-1 items-center justify-center bg-background dark:bg-background-dark">
        {error ? <Text className="text-error">{error}</Text> : <ActivityIndicator />}
      </View>
    )
  }

  const desbloqueadas = evolucao.conquistas.filter((conquista) => conquista.desbloqueada).length
  const progresso = (evolucao.xpDoNivelAtual / evolucao.xpParaProximoNivel) * 100

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-24 px-16 pt-16 pb-48"
    >
      <View
        className="gap-12 rounded-lg bg-game p-24"
        style={[{ borderCurve: 'continuous' }, fundoDegrade(DEGRADE_DO_JOGO)]}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-12">
            <Icone nome="star" tamanho={32} className="text-surface" />
            <Text className="text-4xl font-bold text-surface">Nível {evolucao.nivel}</Text>
          </View>
          <Sobrinha pose="comemorando" tamanho={96} />
        </View>
        <View className="h-8 overflow-hidden rounded-full bg-surface/30">
          <View className="h-8 rounded-full bg-surface" style={{ width: `${Math.min(progresso, 100)}%` }} />
        </View>
        <Text className="text-surface/90">
          {evolucao.xp} XP · faltam {evolucao.xpParaProximoNivel - evolucao.xpDoNivelAtual} para o nível{' '}
          {evolucao.nivel + 1}
        </Text>
      </View>

      <Card className="flex-row items-center gap-16">
        <IconeRedondo nome="flame" tom="warning" tamanho="lg" />
        <View className="flex-1 gap-4">
          <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">Sequência</Text>
          <Text className="text-xl font-bold text-text-primary dark:text-text-primary-dark">
            {evolucao.sequenciaAtual === 1 ? '1 dia' : `${evolucao.sequenciaAtual} dias seguidos`}
          </Text>
          <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
            Sua melhor marca: {dias(evolucao.melhorSequencia)}
          </Text>
        </View>
      </Card>

      <View className="gap-12">
        <Text className="text-lg font-bold text-text-primary dark:text-text-primary-dark">
          Conquistas · {desbloqueadas} de {evolucao.conquistas.length}
        </Text>
        <View className="flex-row flex-wrap gap-12">
          {evolucao.conquistas.map((conquista) => (
            <Card
              key={conquista.id}
              className={`${telaLarga ? 'w-[23%]' : 'w-[47%]'} grow items-center gap-8 ${conquista.desbloqueada ? '' : 'opacity-40'}`}
            >
              <IconeRedondo
                nome={conquista.desbloqueada ? (ICONES_CONQUISTA[conquista.id] ?? 'ribbon') : 'lock-closed'}
                tom={conquista.desbloqueada ? 'game' : 'primary'}
                tamanho="lg"
              />
              <Text className="text-center font-bold text-text-primary dark:text-text-primary-dark">
                {conquista.nome}
              </Text>
              <Text className="text-center text-xs text-text-secondary dark:text-text-secondary-dark">
                {conquista.descricao}
              </Text>
            </Card>
          ))}
        </View>
      </View>

      <View className="gap-12">
        <Text className="text-lg font-bold text-text-primary dark:text-text-primary-dark">De onde vem seu XP</Text>
        <Card className="gap-12">
          {evolucao.fontes.map((fonte) => (
            <View key={fonte.descricao} className="flex-row items-center justify-between gap-12">
              <View className="flex-1">
                <Text className="text-text-primary dark:text-text-primary-dark">{fonte.descricao}</Text>
                <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                  {fonte.xpPorVez} XP cada
                </Text>
              </View>
              <Text className="font-bold text-game dark:text-game-dark">{fonte.xpPorVez * fonte.vezes} XP</Text>
            </View>
          ))}
        </Card>
      </View>
    </ScrollView>
  )
}
