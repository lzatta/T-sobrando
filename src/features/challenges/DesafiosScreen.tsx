import { Link } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { Button } from '../../components/Button'
import { CabecalhoDaAba } from '../../components/CabecalhoDaAba'
import { Card } from '../../components/Card'
import { Icone } from '../../components/Icone'
import { IconeRedondo } from '../../components/IconeRedondo'
import { Input } from '../../components/Input'
import { useTelaLarga } from '../../hooks/useTelaLarga'
import { useDesafios } from './useDesafios'

function formatarData(data: string) {
  return new Date(data).toLocaleDateString('pt-BR')
}

function Indicador({ icone, rotulo, valor }: { icone: 'flame' | 'pulse'; rotulo: string; valor: string }) {
  return (
    <View className="flex-1 flex-row items-center gap-12 rounded bg-background p-12 dark:bg-background-dark">
      <IconeRedondo nome={icone} tom="game" />
      <View>
        <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">{rotulo}</Text>
        <Text className="text-lg font-bold text-text-primary dark:text-text-primary-dark">{valor}</Text>
      </View>
    </View>
  )
}

function TituloDaSecao({ children }: { children: string }) {
  return <Text className="text-lg font-bold text-text-primary dark:text-text-primary-dark">{children}</Text>
}

export function DesafiosScreen() {
  const {
    desafioAtivo,
    streakAtual,
    consistenciaHistorica,
    jaCheckedInHoje,
    mostrarConsolidacao,
    historicoConcluidos,
    historicoConsolidados,
    temParesDisponiveis,
    gastoHojeNaCategoria,
    isLoading,
    isGerando,
    isRegistrandoCheckin,
    error,
    gerar,
    descartar,
    registrarCheckinAcao,
    confirmarConsolidacao,
  } = useDesafios()

  const [descricaoCheckin, setDescricaoCheckin] = useState('')
  const telaLarga = useTelaLarga()
  const ehDesafioFinanceiro = desafioAtivo?.origem === 'financeira'

  function pedirDescarte() {
    Alert.alert('Descartar desafio', 'O progresso desse desafio não volta depois. Quer descartar mesmo?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Descartar', style: 'destructive', onPress: descartar },
    ])
  }

  async function fazerCheckin(tipo: 'cumprido' | 'falhou') {
    await registrarCheckinAcao(tipo, descricaoCheckin)
    setDescricaoCheckin('')
  }

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName={telaLarga ? 'w-full max-w-[1120px] self-center gap-24 px-32 pt-32 pb-48' : 'gap-24 px-16 pt-64 pb-48'}
    >
      <CabecalhoDaAba titulo="Desafios" subtitulo="Um hábito novo por vez" ajuda="desafios" />

      {error ? <Text className="text-error">{error}</Text> : null}

      {isLoading ? (
        <ActivityIndicator />
      ) : desafioAtivo ? (
        <>
          {mostrarConsolidacao ? (
            <View
              className="gap-12 rounded-lg bg-game-soft p-16 dark:bg-game-soft-dark"
              style={{ borderCurve: 'continuous' }}
            >
              <View className="flex-row items-center gap-12">
                <IconeRedondo nome="sparkles" tom="game" />
                <Text className="flex-1 font-bold text-text-primary dark:text-text-primary-dark">
                  Esse hábito já ficou automático para você, ou ainda precisa de esforço?
                </Text>
              </View>
              <Button label="Já é automático" onPress={() => confirmarConsolidacao(true)} />
              <Button
                label="Ainda preciso de esforço"
                variant="secondary"
                onPress={() => confirmarConsolidacao(false)}
              />
            </View>
          ) : null}

          <Card className="gap-16">
            <View className="flex-row items-center gap-8 self-start rounded-full bg-primary-soft px-12 py-4 dark:bg-primary-soft-dark">
              <Icone
                nome={ehDesafioFinanceiro ? 'wallet-outline' : 'walk-outline'}
                tamanho={14}
                className="text-primary dark:text-primary-dark"
              />
              <Text className="text-xs font-semibold text-primary dark:text-primary-dark">
                {ehDesafioFinanceiro ? 'Desafio de gasto' : 'Desafio de comportamento'}
              </Text>
            </View>

            <View className="gap-8">
              <Text className="text-xl font-bold text-text-primary dark:text-text-primary-dark">
                {desafioAtivo.titulo}
              </Text>
              <Text className="text-text-secondary dark:text-text-secondary-dark">{desafioAtivo.descricao}</Text>
            </View>

            <View className="flex-row gap-12">
              <Indicador
                icone="flame"
                rotulo="Sequência"
                valor={`${streakAtual} ${streakAtual === 1 ? 'dia' : 'dias'}`}
              />
              <Indicador icone="pulse" rotulo="Consistência" valor={`${Math.round(consistenciaHistorica * 100)}%`} />
            </View>

            {ehDesafioFinanceiro ? (
              <View className="gap-8">
                <View className="flex-row items-center gap-8">
                  <Icone
                    nome={gastoHojeNaCategoria ? 'alert-circle' : 'checkmark-circle'}
                    className={gastoHojeNaCategoria ? 'text-warning' : 'text-success dark:text-success-dark'}
                  />
                  <Text className="flex-1 font-semibold text-text-primary dark:text-text-primary-dark">
                    {gastoHojeNaCategoria
                      ? 'Teve gasto nessa categoria hoje. Tudo bem, amanhã o desafio continua.'
                      : 'Nenhum gasto nessa categoria hoje.'}
                  </Text>
                </View>
                <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                  O app acompanha esse desafio sozinho pelos seus lançamentos. Você não precisa marcar nada aqui.
                </Text>
              </View>
            ) : jaCheckedInHoje ? (
              <View className="flex-row items-center gap-8">
                <Icone nome="checkmark-circle" className="text-success dark:text-success-dark" />
                <Text className="flex-1 text-text-primary dark:text-text-primary-dark">
                  Check-in de hoje feito. Amanhã tem mais.
                </Text>
              </View>
            ) : (
              <View className="gap-12">
                <Text className="font-bold text-text-primary dark:text-text-primary-dark">Como foi hoje?</Text>
                <Input
                  label="Conte como foi (opcional)"
                  value={descricaoCheckin}
                  onChangeText={setDescricaoCheckin}
                  multiline
                />
                <Button label="Consegui hoje" onPress={() => fazerCheckin('cumprido')} loading={isRegistrandoCheckin} />
                <Button
                  label="Hoje não deu"
                  variant="secondary"
                  onPress={() => fazerCheckin('falhou')}
                  loading={isRegistrandoCheckin}
                />
              </View>
            )}

            <Pressable onPress={pedirDescarte} className="items-center py-4 active:opacity-60">
              <Text className="text-sm text-text-secondary dark:text-text-secondary-dark">Descartar desafio</Text>
            </Pressable>
          </Card>
        </>
      ) : temParesDisponiveis ? (
        <Card className="items-center gap-12 py-24">
          <IconeRedondo nome="trophy" tom="game" tamanho="lg" />
          <Text className="text-center text-text-primary dark:text-text-primary-dark">
            Pronto para colocar em prática o primeiro hábito da sua lista?
          </Text>
          <Button label="Começar desafio" onPress={gerar} loading={isGerando} />
        </Card>
      ) : (
        <Card className="items-center gap-12 py-24">
          <IconeRedondo nome="leaf" tamanho="lg" />
          <Text className="text-center text-text-secondary dark:text-text-secondary-dark">
            Primeiro calcule seu perfil em Hábitos. É de lá que sai o seu primeiro desafio.
          </Text>
          <Link href="/(app)/(tabs)/habitos" asChild>
            <Button label="Ir para Hábitos" variant="secondary" />
          </Link>
        </Card>
      )}

      {historicoConsolidados.length > 0 ? (
        <View className="gap-12">
          <TituloDaSecao>Hábitos consolidados</TituloDaSecao>
          {historicoConsolidados.map((desafio) => (
            <Card key={desafio.id} className="flex-row items-center gap-12">
              <IconeRedondo nome="ribbon" tom="success" />
              <View className="flex-1 gap-4">
                <Text className="font-semibold text-text-primary dark:text-text-primary-dark">{desafio.titulo}</Text>
                <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                  Já é automático para você
                </Text>
              </View>
            </Card>
          ))}
        </View>
      ) : null}

      {historicoConcluidos.length > 0 ? (
        <View className="gap-12">
          <TituloDaSecao>Desafios concluídos</TituloDaSecao>
          {historicoConcluidos.map((desafio) => (
            <Card key={desafio.id} className="flex-row items-center gap-12">
              <IconeRedondo nome="checkmark-done" />
              <View className="flex-1 gap-4">
                <Text className="font-semibold text-text-primary dark:text-text-primary-dark">{desafio.titulo}</Text>
                {desafio.concluido_em ? (
                  <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                    Concluído em {formatarData(desafio.concluido_em)}
                  </Text>
                ) : null}
              </View>
            </Card>
          ))}
        </View>
      ) : null}
    </ScrollView>
  )
}
