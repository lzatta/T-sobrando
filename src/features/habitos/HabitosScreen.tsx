import { useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { Button } from '../../components/Button'
import { CabecalhoDaAba } from '../../components/CabecalhoDaAba'
import { Card } from '../../components/Card'
import { Grade } from '../../components/Grade'
import { Icone, type NomeIcone } from '../../components/Icone'
import { IconeRedondo } from '../../components/IconeRedondo'
import { iconeDaCategoria } from '../../constants/iconesCategorias'
import { formatarMoeda } from '../../utils/moeda'
import { useTelaLarga } from '../../hooks/useTelaLarga'
import { useHabitos } from './useHabitos'

const DURACAO_CONFIRMACAO_MS = 6000

function formatarData(data: string) {
  return new Date(data).toLocaleDateString('pt-BR')
}

function Detalhe({ rotulo, texto }: { rotulo: string; texto: string }) {
  return (
    <Text className="text-sm text-text-secondary dark:text-text-secondary-dark">
      <Text className="font-semibold">{rotulo}: </Text>
      {texto}
    </Text>
  )
}

function BotaoSeta({
  icone,
  desativado,
  onPress,
  rotulo,
}: {
  icone: NomeIcone
  desativado: boolean
  onPress: () => void
  rotulo: string
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desativado}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      className={`h-[36px] w-[36px] items-center justify-center rounded-full bg-background active:opacity-60 dark:bg-background-dark ${
        desativado ? 'opacity-40' : ''
      }`}
    >
      <Icone nome={icone} tamanho={18} className="text-text-secondary dark:text-text-secondary-dark" />
    </Pressable>
  )
}

function ListaDoPerfil({ titulo, itens }: { titulo: string; itens: string[] }) {
  if (itens.length === 0) return null
  return (
    <View className="gap-4">
      <Text className="font-bold text-text-primary dark:text-text-primary-dark">{titulo}</Text>
      {itens.map((item) => (
        <Text key={item} className="text-text-secondary dark:text-text-secondary-dark">
          • {item}
        </Text>
      ))}
    </View>
  )
}

export function HabitosScreen() {
  const { triagemConcluida } = useLocalSearchParams<{ triagemConcluida?: string }>()
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(Boolean(triagemConcluida))
  const [resumoExpandido, setResumoExpandido] = useState(false)
  const telaLarga = useTelaLarga()
  const {
    perfil,
    perfilCalculadoEm,
    pares,
    topCategoria,
    isLoading,
    isCalculando,
    aguardandoPrimeiroCalculo,
    error,
    calcular,
    moverPrioridade,
  } = useHabitos(Boolean(triagemConcluida))

  useEffect(() => {
    if (!mostrarConfirmacao) return
    const timeout = setTimeout(() => setMostrarConfirmacao(false), DURACAO_CONFIRMACAO_MS)
    return () => clearTimeout(timeout)
  }, [mostrarConfirmacao])

  function pedirRecalculo() {
    Alert.alert(
      'Recalcular perfil',
      'Isso gera uma nova lista de hábitos no lugar da atual, e a ordem que você organizou se perde. Continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Continuar', onPress: calcular },
      ]
    )
  }

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName={telaLarga ? 'w-full max-w-[1120px] self-center gap-24 px-32 pt-32 pb-48' : 'gap-24 px-16 pt-64 pb-48'}
    >
      <CabecalhoDaAba titulo="Hábitos" subtitulo="O que pesa no bolso e o que pode entrar no lugar" ajuda="habitos" />

      {mostrarConfirmacao ? (
        <Card className="flex-row items-center gap-12">
          <IconeRedondo nome="checkmark-circle" tom="success" />
          <Text className="flex-1 text-text-primary dark:text-text-primary-dark">
            Triagem concluída. Seu perfil está sendo preparado aqui embaixo.
          </Text>
          <Pressable onPress={() => setMostrarConfirmacao(false)} hitSlop={12} accessibilityLabel="Fechar aviso">
            <Icone nome="close" tamanho={20} className="text-text-secondary dark:text-text-secondary-dark" />
          </Pressable>
        </Card>
      ) : null}

      {error ? <Text className="text-error">{error}</Text> : null}

      {isLoading ? (
        <ActivityIndicator />
      ) : (
        <>
          {topCategoria ? (
            <Card className="flex-row items-center gap-12">
              <IconeRedondo nome={iconeDaCategoria(topCategoria.categoriaNome)} tom="warning" />
              <View className="flex-1 gap-4">
                <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                  Seu maior gasto este mês
                </Text>
                <Text className="font-bold text-text-primary dark:text-text-primary-dark">
                  {topCategoria.categoriaNome}: {formatarMoeda(topCategoria.valorTotal)}
                </Text>
                <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                  {topCategoria.percentualDoPeriodo.toFixed(0)}% do que você gastou no mês
                </Text>
              </View>
            </Card>
          ) : null}

          {perfil && pares.length > 0 ? (
            <View className="gap-12">
              <Text className="text-lg font-bold text-text-primary dark:text-text-primary-dark">Seus hábitos</Text>

              <Grade colunas={2}>
                {pares.map((par, index) => (
                  <Card key={par.id} className="gap-12">
                    <View className="flex-row items-center gap-8">
                      <View className="h-[28px] w-[28px] items-center justify-center rounded-full bg-primary dark:bg-primary-dark">
                        <Text className="text-xs font-bold text-surface dark:text-background-dark">{index + 1}</Text>
                      </View>
                      <Text className="flex-1 text-xs text-text-secondary dark:text-text-secondary-dark">
                        {index === 0 ? 'Próximo desafio sai daqui' : 'Na fila'}
                      </Text>
                      <BotaoSeta
                        icone="arrow-up"
                        rotulo="Subir"
                        desativado={index === 0}
                        onPress={() => moverPrioridade(index, 'cima')}
                      />
                      <BotaoSeta
                        icone="arrow-down"
                        rotulo="Descer"
                        desativado={index === pares.length - 1}
                        onPress={() => moverPrioridade(index, 'baixo')}
                      />
                    </View>

                    <View className="gap-4 rounded bg-error-soft p-12 dark:bg-error-soft-dark">
                      <Text className="text-xs font-bold text-error dark:text-error-dark">HOJE</Text>
                      <Text className="font-bold text-text-primary dark:text-text-primary-dark">
                        {par.habito_ruim.nome}
                      </Text>
                      <Detalhe rotulo="Gatilho" texto={par.habito_ruim.gatilho} />
                      <Detalhe rotulo="O que você ganha" texto={par.habito_ruim.recompensa} />
                    </View>

                    <View className="items-center">
                      <Icone nome="arrow-down-circle" tamanho={28} className="text-primary dark:text-primary-dark" />
                    </View>

                    <View className="gap-4 rounded bg-success-soft p-12 dark:bg-success-soft-dark">
                      <Text className="text-xs font-bold text-success dark:text-success-dark">TROQUE POR</Text>
                      <Text className="font-bold text-text-primary dark:text-text-primary-dark">
                        {par.habito_substituto.nome}
                      </Text>
                      <Detalhe rotulo="Gatilho" texto={par.habito_substituto.gatilho} />
                      <Detalhe rotulo="O que você ganha" texto={par.habito_substituto.recompensa} />
                      <Detalhe rotulo="Te aproxima de" texto={par.habito_substituto.beneficio_vida} />
                    </View>
                  </Card>
                ))}
              </Grade>
            </View>
          ) : null}

          {perfil ? (
            <Card className="gap-16">
              <Pressable
                onPress={() => setResumoExpandido((atual) => !atual)}
                className="flex-row items-center gap-12 active:opacity-60"
              >
                <IconeRedondo nome="person" />
                <Text className="flex-1 font-bold text-text-primary dark:text-text-primary-dark">
                  Seu perfil financeiro
                </Text>
                <Icone
                  nome={resumoExpandido ? 'chevron-up' : 'chevron-down'}
                  tamanho={20}
                  className="text-text-secondary dark:text-text-secondary-dark"
                />
              </Pressable>

              {resumoExpandido ? (
                <View className="gap-16">
                  <Text className="text-text-secondary dark:text-text-secondary-dark">{perfil.resumo}</Text>
                  <ListaDoPerfil titulo="Pontos fortes" itens={perfil.pontos_fortes} />
                  <ListaDoPerfil titulo="Pontos de atenção" itens={perfil.pontos_atencao} />
                  <View className="gap-4">
                    <Text className="font-bold text-text-primary dark:text-text-primary-dark">Recomendação</Text>
                    <Text className="text-text-secondary dark:text-text-secondary-dark">
                      {perfil.recomendacao_geral}
                    </Text>
                  </View>
                </View>
              ) : null}

              {perfilCalculadoEm ? (
                <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                  Calculado em {formatarData(perfilCalculadoEm)}
                </Text>
              ) : null}

              <Button label="Recalcular perfil" variant="secondary" onPress={pedirRecalculo} loading={isCalculando} />
            </Card>
          ) : aguardandoPrimeiroCalculo ? (
            <Card className="flex-row items-center gap-12">
              <ActivityIndicator />
              <Text className="flex-1 text-text-secondary dark:text-text-secondary-dark">Calculando seu perfil...</Text>
            </Card>
          ) : (
            <Card className="items-center gap-12 py-24">
              <IconeRedondo nome="sparkles" tamanho="lg" />
              <Text className="text-center text-text-secondary dark:text-text-secondary-dark">
                Com as respostas da triagem, o app monta seu perfil e uma lista de hábitos para trocar.
              </Text>
              <Button label="Calcular meu perfil" onPress={calcular} loading={isCalculando} />
            </Card>
          )}
        </>
      )}
    </ScrollView>
  )
}
