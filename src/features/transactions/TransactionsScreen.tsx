import { useState } from 'react'
import { Alert, Pressable, SectionList, Text, View } from 'react-native'
import { Card } from '../../components/Card'
import { Icone } from '../../components/Icone'
import { IconeRedondo } from '../../components/IconeRedondo'
import { iconeDaCategoria } from '../../constants/iconesCategorias'
import { INSTITUICOES } from '../../constants/instituicoes'
import { formatarDataISO, paraDataISO } from '../../utils/data'
import { formatarMoeda } from '../../utils/moeda'
import { FolhaDeFiltros } from './components/FolhaDeFiltros'
import { OPCOES_PERIODO, contarFiltrosAtivos, intervaloDoPeriodo, type FiltrosTransacao } from './filtrarTransacoes'
import { FORMAS_PAGAMENTO, type Transacao } from './types'
import { useTransactions } from './useTransactions'

function nomeInstituicao(instituicao: string, instituicaoOutro: string | null) {
  if (instituicao === 'outro') return instituicaoOutro || 'Outro'
  return INSTITUICOES.find((item) => item.value === instituicao)?.label ?? instituicao
}

function detalhes(transacao: Transacao) {
  const partes = [transacao.categories?.nome ?? 'Sem categoria', nomeInstituicao(transacao.instituicao, transacao.instituicao_outro)]
  const forma = FORMAS_PAGAMENTO.find((item) => item.value === transacao.forma_pagamento)
  if (forma) partes.push(transacao.total_parcelas ? `${forma.label} em ${transacao.total_parcelas}x` : forma.label)
  return partes.join(' · ')
}

function tituloDoDia(dataISO: string) {
  const hoje = new Date()
  const ontem = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 1)
  if (dataISO === paraDataISO(hoje)) return 'Hoje'
  if (dataISO === paraDataISO(ontem)) return 'Ontem'
  return formatarDataISO(dataISO)
}

function agruparPorDia(transacoes: Transacao[]) {
  const grupos = new Map<string, Transacao[]>()
  for (const transacao of transacoes) {
    grupos.set(transacao.data, [...(grupos.get(transacao.data) ?? []), transacao])
  }
  return [...grupos.entries()].map(([dia, itens]) => ({ titulo: tituloDoDia(dia), data: itens }))
}

function ChipAtivo({ texto, onRemover }: { texto: string; onRemover: () => void }) {
  return (
    <Pressable
      onPress={onRemover}
      accessibilityRole="button"
      accessibilityLabel={`Tirar filtro ${texto}`}
      className="flex-row items-center gap-4 rounded-full bg-primary-soft px-12 py-4 active:opacity-60 dark:bg-primary-soft-dark"
    >
      <Text className="text-sm text-primary dark:text-primary-dark">{texto}</Text>
      <Icone nome="close" tamanho={14} className="text-primary dark:text-primary-dark" />
    </Pressable>
  )
}

function rotuloDoPeriodo(filtros: FiltrosTransacao) {
  if (filtros.periodo !== 'personalizado') return OPCOES_PERIODO.find((opcao) => opcao.value === filtros.periodo)?.label ?? ''
  const { inicio, fim } = intervaloDoPeriodo(filtros, new Date())
  return `${inicio ? formatarDataISO(inicio) : '...'} a ${fim ? formatarDataISO(fim) : '...'}`
}

export function TransactionsScreen() {
  const { transacoes, totalSemFiltro, totais, categorias, filtros, setFiltros, limparFiltros, isLoading, error, remover } =
    useTransactions()
  const [filtrosAbertos, setFiltrosAbertos] = useState(false)
  const ativos = contarFiltrosAtivos(filtros)
  const nomeDaCategoria = categorias.find((categoria) => categoria.id === filtros.categoriaId)?.nome

  function pedirExclusao(transacao: Transacao) {
    const mensagem = transacao.total_parcelas
      ? `Isso exclui as ${transacao.total_parcelas} parcelas dessa compra.`
      : 'Essa transação vai sumir do app.'
    Alert.alert('Excluir transação', mensagem, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => remover(transacao) },
    ])
  }

  return (
    <SectionList
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-8 px-16 pb-48"
      sections={agruparPorDia(transacoes)}
      keyExtractor={(item) => item.id}
      refreshing={isLoading}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        <View className="gap-12 pt-8">
          <View className="flex-row items-center gap-8">
            <Pressable
              onPress={() => setFiltrosAbertos(true)}
              accessibilityRole="button"
              className="flex-row items-center gap-8 rounded-full border border-border bg-surface px-16 py-8 active:opacity-70 dark:border-border-dark dark:bg-surface-dark"
            >
              <Icone nome="options-outline" tamanho={18} className="text-primary dark:text-primary-dark" />
              <Text className="font-semibold text-text-primary dark:text-text-primary-dark">Filtros</Text>
              {ativos > 0 ? (
                <View className="h-[20px] min-w-[20px] items-center justify-center rounded-full bg-primary px-4 dark:bg-primary-dark">
                  <Text className="text-xs font-bold text-surface dark:text-background-dark">{ativos}</Text>
                </View>
              ) : null}
            </Pressable>
            {ativos > 0 ? (
              <Pressable onPress={limparFiltros} hitSlop={8} className="active:opacity-60">
                <Text className="text-sm text-text-secondary dark:text-text-secondary-dark">Limpar filtros</Text>
              </Pressable>
            ) : null}
          </View>

          {ativos > 0 ? (
            <View className="flex-row flex-wrap gap-8">
              {filtros.periodo !== 'tudo' ? (
                <ChipAtivo texto={rotuloDoPeriodo(filtros)} onRemover={() => setFiltros({ ...filtros, periodo: 'tudo' })} />
              ) : null}
              {filtros.tipo !== 'todos' ? (
                <ChipAtivo
                  texto={filtros.tipo === 'receita' ? 'Receitas' : 'Despesas'}
                  onRemover={() => setFiltros({ ...filtros, tipo: 'todos' })}
                />
              ) : null}
              {nomeDaCategoria ? (
                <ChipAtivo texto={nomeDaCategoria} onRemover={() => setFiltros({ ...filtros, categoriaId: null })} />
              ) : null}
            </View>
          ) : null}

          {transacoes.length > 0 ? (
            <Card className="flex-row gap-12 py-12">
              <View className="flex-1">
                <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">Entrou</Text>
                <Text className="font-bold text-success dark:text-success-dark" numberOfLines={1} adjustsFontSizeToFit>
                  {formatarMoeda(totais.entrou)}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">Saiu</Text>
                <Text className="font-bold text-error dark:text-error-dark" numberOfLines={1} adjustsFontSizeToFit>
                  {formatarMoeda(totais.saiu)}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">Diferença</Text>
                <Text className="font-bold text-text-primary dark:text-text-primary-dark" numberOfLines={1} adjustsFontSizeToFit>
                  {formatarMoeda(totais.entrou - totais.saiu)}
                </Text>
              </View>
            </Card>
          ) : null}

          {error ? <Text className="text-error">{error}</Text> : null}

          <FolhaDeFiltros
            aberta={filtrosAbertos}
            filtros={filtros}
            categorias={categorias}
            onAplicar={setFiltros}
            onFechar={() => setFiltrosAbertos(false)}
          />
        </View>
      }
      ListEmptyComponent={
        isLoading ? undefined : (
          <Card className="mt-16 items-center gap-8 py-24">
            <IconeRedondo nome={totalSemFiltro > 0 ? 'search-outline' : 'receipt-outline'} tamanho="lg" />
            <Text className="text-center text-text-secondary dark:text-text-secondary-dark">
              {totalSemFiltro > 0
                ? 'Nenhuma transação com esses filtros.'
                : 'Nenhuma transação ainda. Toque no + da barra de baixo para lançar a primeira.'}
            </Text>
          </Card>
        )
      }
      renderSectionHeader={({ section }) => (
        <Text className="pt-16 text-sm font-bold uppercase text-text-secondary dark:text-text-secondary-dark">
          {section.titulo}
        </Text>
      )}
      renderItem={({ item }) => {
        const receita = item.tipo === 'receita'
        return (
          <Card className="flex-row items-center gap-12 py-12">
            <IconeRedondo nome={iconeDaCategoria(item.categories?.nome)} tom={receita ? 'success' : 'primary'} />
            <View className="flex-1 gap-4">
              <Text className="font-semibold text-text-primary dark:text-text-primary-dark" numberOfLines={1}>
                {item.descricao || item.categories?.nome || (receita ? 'Receita' : 'Despesa')}
              </Text>
              <Text className="text-xs text-text-secondary dark:text-text-secondary-dark" numberOfLines={1}>
                {detalhes(item)}
              </Text>
            </View>
            <Text className={`font-bold ${receita ? 'text-success dark:text-success-dark' : 'text-error dark:text-error-dark'}`}>
              {receita ? '+' : '−'} {formatarMoeda(item.valor)}
            </Text>
            <Pressable
              onPress={() => pedirExclusao(item)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Excluir transação"
              className="active:opacity-60"
            >
              <Icone nome="trash-outline" tamanho={18} className="text-text-secondary dark:text-text-secondary-dark" />
            </Pressable>
          </Card>
        )
      }}
    />
  )
}
