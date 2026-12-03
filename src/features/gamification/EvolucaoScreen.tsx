import { useFocusEffect } from 'expo-router'
import { useCallback } from 'react'
import { ActivityIndicator, ScrollView, Text, View } from 'react-native'
import { BarraPercentual } from '../../components/BarraPercentual'
import { Card } from '../../components/Card'
import { useEvolucao } from './useEvolucao'

function dias(quantidade: number) {
  return quantidade === 1 ? '1 dia' : `${quantidade} dias`
}

export function EvolucaoScreen() {
  const { evolucao, error, carregar } = useEvolucao()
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

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-16 px-24 pt-24 pb-32"
    >
      <Card className="gap-8">
        <Text className="text-2xl font-semibold text-text-primary dark:text-text-primary-dark">
          Nível {evolucao.nivel}
        </Text>
        <BarraPercentual percentual={(evolucao.xpDoNivelAtual / evolucao.xpParaProximoNivel) * 100} />
        <Text className="text-text-secondary dark:text-text-secondary-dark">
          {evolucao.xp} XP · faltam {evolucao.xpParaProximoNivel - evolucao.xpDoNivelAtual} para o nível{' '}
          {evolucao.nivel + 1}
        </Text>
      </Card>

      <Card className="gap-4">
        <Text className="text-text-secondary dark:text-text-secondary-dark">Sequência</Text>
        <Text className="text-xl font-semibold text-text-primary dark:text-text-primary-dark">
          {evolucao.sequenciaAtual === 1 ? '1 dia' : `${evolucao.sequenciaAtual} dias seguidos`}
        </Text>
        <Text className="text-text-secondary dark:text-text-secondary-dark">
          Conta os dias em que você registrou alguma coisa ou fez check-in. Sua melhor marca: {dias(evolucao.melhorSequencia)}.
        </Text>
      </Card>

      <View className="gap-12">
        <Text className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
          Conquistas ({desbloqueadas} de {evolucao.conquistas.length})
        </Text>
        {evolucao.conquistas.map((conquista) => (
          <Card key={conquista.id} className={`gap-4 ${conquista.desbloqueada ? '' : 'opacity-50'}`}>
            <Text className="font-semibold text-text-primary dark:text-text-primary-dark">
              {conquista.desbloqueada ? '✓ ' : ''}
              {conquista.nome}
            </Text>
            <Text className="text-text-secondary dark:text-text-secondary-dark">{conquista.descricao}</Text>
          </Card>
        ))}
      </View>

      <View className="gap-12">
        <Text className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">De onde vem seu XP</Text>
        <Card className="gap-8">
          {evolucao.fontes.map((fonte) => (
            <View key={fonte.descricao} className="flex-row justify-between gap-12">
              <Text className="flex-1 text-text-primary dark:text-text-primary-dark">
                {fonte.descricao} ({fonte.xpPorVez} XP cada)
              </Text>
              <Text className="text-text-secondary dark:text-text-secondary-dark">{fonte.xpPorVez * fonte.vezes} XP</Text>
            </View>
          ))}
        </Card>
      </View>
    </ScrollView>
  )
}
