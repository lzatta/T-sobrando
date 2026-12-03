import { useState } from 'react'
import { Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { BarraPercentual } from '../../components/BarraPercentual'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Grade } from '../../components/Grade'
import { Icone } from '../../components/Icone'
import { IconeRedondo } from '../../components/IconeRedondo'
import { INSTITUICOES } from '../../constants/instituicoes'
import { formatarDataISO, mesEAno } from '../../utils/data'
import { formatarMoeda } from '../../utils/moeda'
import { resumirDivida } from './calcularDivida'
import { FormDivida } from './components/FormDivida'
import { SimuladorQuitacao } from './components/SimuladorQuitacao'
import { TIPOS_DIVIDA, type Divida } from './types'
import { useDividas } from './useDividas'

function nomeDoBanco(valor: string) {
  return INSTITUICOES.find((item) => item.value === valor)?.label ?? valor
}

export function DividasScreen() {
  const { dividas, totalQueFalta, error, adicionar, remover, pagar } = useDividas()
  const [mostrarForm, setMostrarForm] = useState(false)
  const [simulando, setSimulando] = useState<string | null>(null)

  function pedirPagamento(divida: Divida) {
    Alert.alert(
      'Pagar parcela',
      `A parcela de ${formatarMoeda(divida.valor_parcela)} de "${divida.nome}" sai do seu saldo hoje e entra nas transações. Confirma?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Paguei',
          onPress: () => pagar(divida.id).catch((err) => console.error('[DividasScreen] pagar:', err)),
        },
      ]
    )
  }

  function pedirExclusao(divida: Divida) {
    Alert.alert(
      'Excluir dívida',
      `Quer tirar "${divida.nome}" do app? As parcelas já lançadas continuam nas transações.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => remover(divida.id) },
      ]
    )
  }

  async function salvar(...args: Parameters<typeof adicionar>) {
    await adicionar(...args)
    setMostrarForm(false)
  }

  const emAberto = dividas.filter((divida) => divida.parcelas_pagas < divida.total_parcelas)
  const quitadas = dividas.filter((divida) => divida.parcelas_pagas >= divida.total_parcelas)

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-16 px-16 pt-16 pb-48"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {error ? <Text className="text-error">{error}</Text> : null}

      {emAberto.length > 0 ? (
        <Card className="flex-row items-center gap-12">
          <IconeRedondo nome="trending-down" tom="error" tamanho="lg" />
          <View className="flex-1 gap-4">
            <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">Falta pagar no total</Text>
            <Text className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">
              {formatarMoeda(totalQueFalta)}
            </Text>
            <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
              Esse valor já é descontado do seu patrimônio.
            </Text>
          </View>
        </Card>
      ) : null}

      <Grade colunas={2}>
        {emAberto.map((divida) => {
          const resumo = resumirDivida(divida)
          const tipo = TIPOS_DIVIDA.find((item) => item.value === divida.tipo)
          return (
            <Card key={divida.id} className="gap-12">
              <View className="flex-row items-center gap-12">
                <IconeRedondo nome={tipo?.icone ?? 'document-text-outline'} />
                <View className="flex-1 gap-4">
                  <Text className="font-bold text-text-primary dark:text-text-primary-dark">{divida.nome}</Text>
                  <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                    {tipo?.label} · {nomeDoBanco(divida.instituicao)}
                  </Text>
                </View>
                <Pressable
                  onPress={() => pedirExclusao(divida)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Excluir dívida"
                  className="active:opacity-60"
                >
                  <Icone
                    nome="trash-outline"
                    tamanho={18}
                    className="text-text-secondary dark:text-text-secondary-dark"
                  />
                </Pressable>
              </View>

              <BarraPercentual percentual={resumo.percentualPago} />
              <Text className="text-sm text-text-secondary dark:text-text-secondary-dark">
                {divida.parcelas_pagas} de {divida.total_parcelas} parcelas pagas · faltam{' '}
                {formatarMoeda(resumo.valorQueFalta)}
              </Text>

              <View className="flex-row gap-12">
                <View className="flex-1 rounded bg-background p-12 dark:bg-background-dark">
                  <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">Próxima parcela</Text>
                  <Text className="font-bold text-text-primary dark:text-text-primary-dark">
                    {formatarMoeda(divida.valor_parcela)}
                  </Text>
                  {resumo.proximoVencimento ? (
                    <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                      vence {formatarDataISO(resumo.proximoVencimento)}
                    </Text>
                  ) : null}
                </View>
                <View className="flex-1 rounded bg-background p-12 dark:bg-background-dark">
                  <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">Quitação</Text>
                  <Text className="font-bold text-text-primary dark:text-text-primary-dark">
                    {mesEAno(resumo.quitaEm)}
                  </Text>
                  <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                    {resumo.parcelasQueFaltam === 1 ? 'falta 1 parcela' : `faltam ${resumo.parcelasQueFaltam} parcelas`}
                  </Text>
                </View>
              </View>

              {simulando === divida.id ? (
                <SimuladorQuitacao divida={divida} parcelasQueFaltam={resumo.parcelasQueFaltam} />
              ) : null}

              <Button label="Paguei a parcela" onPress={() => pedirPagamento(divida)} />
              <Button
                label={simulando === divida.id ? 'Fechar simulação' : 'Simular quitação'}
                variant="secondary"
                onPress={() => setSimulando(simulando === divida.id ? null : divida.id)}
              />
            </Card>
          )
        })}
      </Grade>

      {dividas.length === 0 && !mostrarForm ? (
        <Card className="items-center gap-12 py-24">
          <IconeRedondo nome="trending-down" tamanho="lg" />
          <Text className="text-center text-text-secondary dark:text-text-secondary-dark">
            Cadastre empréstimos e financiamentos para ver quanto falta pagar e quando acaba. Compra no cartão e boleto
            parcelado ficam em Cartões e boletos.
          </Text>
        </Card>
      ) : null}

      {mostrarForm ? (
        <Card>
          <FormDivida onSalvar={salvar} onCancelar={() => setMostrarForm(false)} />
        </Card>
      ) : (
        <Button label="Adicionar dívida" variant="secondary" onPress={() => setMostrarForm(true)} />
      )}

      {quitadas.length > 0 ? (
        <View className="gap-12">
          <Text className="text-lg font-bold text-text-primary dark:text-text-primary-dark">Quitadas</Text>
          {quitadas.map((divida) => (
            <Card key={divida.id} className="flex-row items-center gap-12">
              <IconeRedondo nome="checkmark-done" tom="success" />
              <View className="flex-1 gap-4">
                <Text className="font-semibold text-text-primary dark:text-text-primary-dark">{divida.nome}</Text>
                <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                  {formatarMoeda(resumirDivida(divida).valorTotal)} pagos em {divida.total_parcelas} parcelas
                </Text>
              </View>
              <Pressable
                onPress={() => pedirExclusao(divida)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Excluir dívida"
                className="active:opacity-60"
              >
                <Icone
                  nome="trash-outline"
                  tamanho={18}
                  className="text-text-secondary dark:text-text-secondary-dark"
                />
              </Pressable>
            </Card>
          ))}
        </View>
      ) : null}
    </ScrollView>
  )
}
