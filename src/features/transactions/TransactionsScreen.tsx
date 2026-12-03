import { Alert, Pressable, SectionList, Text, View } from 'react-native'
import { Card } from '../../components/Card'
import { Icone } from '../../components/Icone'
import { IconeRedondo } from '../../components/IconeRedondo'
import { iconeDaCategoria } from '../../constants/iconesCategorias'
import { INSTITUICOES } from '../../constants/instituicoes'
import { formatarDataISO, paraDataISO } from '../../utils/data'
import { formatarMoeda } from '../../utils/moeda'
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

export function TransactionsScreen() {
  const { transacoes, isLoading, error, remover } = useTransactions()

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
      ListHeaderComponent={error ? <Text className="py-8 text-error">{error}</Text> : undefined}
      ListEmptyComponent={
        isLoading ? undefined : (
          <Card className="mt-16 items-center gap-8 py-24">
            <IconeRedondo nome="receipt-outline" tamanho="lg" />
            <Text className="text-center text-text-secondary dark:text-text-secondary-dark">
              Nenhuma transação ainda. Toque no + da barra de baixo para lançar a primeira.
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
