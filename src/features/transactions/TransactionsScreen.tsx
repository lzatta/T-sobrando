import { Link } from 'expo-router'
import { Alert, FlatList, Pressable, Text, View } from 'react-native'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { INSTITUICOES } from '../../constants/instituicoes'
import { formatarDataISO } from '../../utils/data'
import { FORMAS_PAGAMENTO, type Transacao } from './types'
import { useTransactions } from './useTransactions'

function nomeInstituicao(instituicao: string, instituicaoOutro: string | null) {
  if (instituicao === 'outro') return instituicaoOutro || 'Outro'
  return INSTITUICOES.find((item) => item.value === instituicao)?.label ?? instituicao
}

function detalhes(transacao: Transacao) {
  const partes = [nomeInstituicao(transacao.instituicao, transacao.instituicao_outro)]
  const forma = FORMAS_PAGAMENTO.find((item) => item.value === transacao.forma_pagamento)
  if (forma) partes.push(transacao.total_parcelas ? `${forma.label} em ${transacao.total_parcelas}x` : forma.label)
  partes.push(formatarDataISO(transacao.data))
  return partes.join(' · ')
}

export function TransactionsScreen() {
  const { transacoes, isLoading, error, remover } = useTransactions()

  function pedirExclusao(transacao: Transacao) {
    if (!transacao.total_parcelas) {
      remover(transacao)
      return
    }
    Alert.alert('Excluir compra', `Isso exclui as ${transacao.total_parcelas} parcelas dessa compra.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => remover(transacao) },
    ])
  }

  return (
    <View className="flex-1 gap-16 bg-background px-24 pt-24 dark:bg-background-dark">
      <Text className="text-2xl font-semibold text-text-primary dark:text-text-primary-dark">Transações</Text>

      <Link href="/(app)/nova-transacao" asChild>
        <Button label="Nova transação" />
      </Link>

      <Link href="/(app)/categorias" className="text-primary">
        Categorias
      </Link>

      {error ? <Text className="text-error">{error}</Text> : null}

      <FlatList
        data={transacoes}
        keyExtractor={(item) => item.id}
        refreshing={isLoading}
        contentContainerClassName="gap-12"
        renderItem={({ item }) => (
          <Card className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-text-primary dark:text-text-primary-dark">
                {item.descricao || item.categories?.nome || (item.tipo === 'receita' ? 'Receita' : 'Despesa')}
              </Text>
              <Text className="text-text-secondary dark:text-text-secondary-dark">{detalhes(item)}</Text>
            </View>
            <Text className={item.tipo === 'receita' ? 'font-semibold text-success' : 'font-semibold text-error'}>
              {item.tipo === 'receita' ? '+' : '-'}
              {item.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </Text>
            <Pressable onPress={() => pedirExclusao(item)} className="ml-12">
              <Text className="text-error">Excluir</Text>
            </Pressable>
          </Card>
        )}
      />
    </View>
  )
}
