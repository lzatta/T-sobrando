import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { useSession } from '../../stores/AuthContext'
import { listCategorias } from '../categories/categoriesService'
import type { Categoria } from '../categories/types'
import { FILTROS_PADRAO, filtrarTransacoes, totaisDoFiltro, type FiltrosTransacao } from './filtrarTransacoes'
import { deleteTransacao, listTransacoes } from './transactionsService'
import type { Transacao } from './types'

export function useTransactions() {
  const { session } = useSession()
  const [transacoes, setTransacoes] = useState<Transacao[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [filtros, setFiltros] = useState<FiltrosTransacao>(FILTROS_PADRAO)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    if (!session) return
    setIsLoading(true)
    try {
      const [dados, dadosCategorias] = await Promise.all([listTransacoes(session.user.id), listCategorias(session.user.id)])
      setTransacoes(dados)
      setCategorias(dadosCategorias)
      setError(null)
    } catch (err) {
      console.error('[useTransactions] falha ao carregar transações:', err)
      setError('Não foi possível carregar as transações.')
    } finally {
      setIsLoading(false)
    }
  }, [session])

  useFocusEffect(
    useCallback(() => {
      carregar()
    }, [carregar])
  )

  async function remover(transacao: Transacao) {
    await deleteTransacao(transacao)
    await carregar()
  }

  const filtradas = filtrarTransacoes(transacoes, filtros)

  return {
    transacoes: filtradas,
    totalSemFiltro: transacoes.length,
    totais: totaisDoFiltro(filtradas),
    categorias,
    filtros,
    setFiltros,
    limparFiltros: () => setFiltros(FILTROS_PADRAO),
    isLoading,
    error,
    remover,
  }
}
