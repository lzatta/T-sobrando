import { Link } from 'expo-router'
import { useState } from 'react'
import { Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { BarraPercentual } from '../../components/BarraPercentual'
import { Button } from '../../components/Button'
import { CabecalhoDaAba } from '../../components/CabecalhoDaAba'
import { Card } from '../../components/Card'
import { Grade } from '../../components/Grade'
import { Icone, type NomeIcone } from '../../components/Icone'
import { IconeRedondo } from '../../components/IconeRedondo'
import { SegmentedToggle } from '../../components/SegmentedToggle'
import { formatarDataISO } from '../../utils/data'
import { formatarMoeda } from '../../utils/moeda'
import { AporteModal } from './components/AporteModal'
import { calcularStatusMeta, type StatusMeta } from './calcularAporte'
import { CATEGORIAS_META, type Meta } from './types'
import { useTelaLarga } from '../../hooks/useTelaLarga'
import { useGoals } from './useGoals'

const FILTROS: { value: StatusMeta; label: string }[] = [
  { value: 'em_andamento', label: 'Em andamento' },
  { value: 'concluida', label: 'Concluídas' },
  { value: 'vencida', label: 'Vencidas' },
]

const ICONES_META: Record<string, NomeIcone> = {
  viagem: 'airplane',
  casa: 'home',
  carro: 'car',
  educacao: 'school',
  reserva_emergencia: 'shield-checkmark',
  outro: 'flag',
}

function nomeCategoria(meta: Meta) {
  if (meta.categoria === 'outro') return meta.categoria_outro || 'Outro'
  return CATEGORIAS_META.find((categoria) => categoria.value === meta.categoria)?.label ?? meta.categoria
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

export function GoalsScreen() {
  const { metas, isLoading, error, remover, moverPrioridade, recarregar } = useGoals()
  const [metaAportando, setMetaAportando] = useState<Meta | null>(null)
  const [filtro, setFiltro] = useState<StatusMeta>('em_andamento')
  const telaLarga = useTelaLarga()

  const metasFiltradas = metas.filter(
    (meta) => calcularStatusMeta(meta.valor_atual, meta.valor_alvo, meta.prazo) === filtro
  )

  function pedirExclusao(meta: Meta) {
    Alert.alert('Excluir meta', `A meta "${meta.nome}" e o valor guardado nela somem do app. Quer excluir?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => remover(meta.id) },
    ])
  }

  return (
    <>
      <ScrollView
        className="flex-1 bg-background dark:bg-background-dark"
        contentContainerClassName={telaLarga ? 'w-full max-w-[1120px] self-center gap-16 px-32 pt-32 pb-48' : 'gap-16 px-16 pt-64 pb-48'}
      >
        <View className="gap-16">
          <CabecalhoDaAba titulo="Metas" subtitulo="O motivo para o dinheiro sobrar" ajuda="metas" />
          <Link href="/(app)/nova-meta" asChild>
            <Button label="Nova meta" />
          </Link>
          <SegmentedToggle opcoes={FILTROS} valor={filtro} onChange={setFiltro} />
          {error ? <Text className="text-error">{error}</Text> : null}
        </View>
        {metasFiltradas.length === 0 && !isLoading ? (
          <Card className="items-center gap-8 py-24">
            <IconeRedondo nome="flag-outline" tamanho="lg" />
            <Text className="text-center text-text-secondary dark:text-text-secondary-dark">
              {filtro === 'em_andamento'
                ? 'Nenhuma meta em andamento. Que tal criar a primeira?'
                : filtro === 'concluida'
                  ? 'Nenhuma meta concluída ainda.'
                  : 'Nenhuma meta vencida.'}
            </Text>
          </Card>
        ) : null}
        <Grade colunas={2}>
          {metasFiltradas.map((item) => {
            const index = metas.findIndex((meta) => meta.id === item.id)
            const progresso = item.valor_alvo > 0 ? Math.min((item.valor_atual / item.valor_alvo) * 100, 100) : 0
            const status = calcularStatusMeta(item.valor_atual, item.valor_alvo, item.prazo)
            const falta = Math.max(item.valor_alvo - item.valor_atual, 0)

            return (
              <Card key={item.id} className="gap-16">
                <View className="flex-row items-center gap-12">
                  <IconeRedondo
                    nome={ICONES_META[item.categoria] ?? 'flag'}
                    tom={status === 'concluida' ? 'success' : status === 'vencida' ? 'error' : 'primary'}
                  />
                  <View className="flex-1 gap-4">
                    <Text
                      className="text-base font-bold text-text-primary dark:text-text-primary-dark"
                      numberOfLines={1}
                    >
                      {item.nome}
                    </Text>
                    <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
                      {nomeCategoria(item)} · até {formatarDataISO(item.prazo)}
                    </Text>
                  </View>
                  <Text
                    className={`text-xl font-bold ${
                      status === 'concluida'
                        ? 'text-success dark:text-success-dark'
                        : 'text-primary dark:text-primary-dark'
                    }`}
                  >
                    {Math.round(progresso)}%
                  </Text>
                </View>

                <BarraPercentual percentual={progresso} />

                <Text className="text-text-secondary dark:text-text-secondary-dark">
                  {status === 'concluida'
                    ? `Meta alcançada: ${formatarMoeda(item.valor_atual)} guardados.`
                    : `${formatarMoeda(item.valor_atual)} de ${formatarMoeda(item.valor_alvo)} · faltam ${formatarMoeda(falta)}`}
                  {status === 'vencida' ? ' · prazo vencido' : ''}
                </Text>

                <View className="flex-row items-center gap-8">
                  <BotaoSeta
                    icone="arrow-up"
                    rotulo="Subir prioridade"
                    desativado={index === 0}
                    onPress={() => moverPrioridade(index, 'cima')}
                  />
                  <BotaoSeta
                    icone="arrow-down"
                    rotulo="Descer prioridade"
                    desativado={index === metas.length - 1}
                    onPress={() => moverPrioridade(index, 'baixo')}
                  />
                  <BotaoSeta
                    icone="trash-outline"
                    rotulo="Excluir meta"
                    desativado={false}
                    onPress={() => pedirExclusao(item)}
                  />
                  <View className="flex-1" />
                  {status === 'em_andamento' ? <Button label="Aportar" onPress={() => setMetaAportando(item)} /> : null}
                </View>
              </Card>
            )
          })}
        </Grade>
      </ScrollView>

      <AporteModal
        meta={metaAportando}
        onFechar={() => setMetaAportando(null)}
        onConfirmado={() => {
          setMetaAportando(null)
          recarregar()
        }}
      />
    </>
  )
}
