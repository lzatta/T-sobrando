import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { useSession } from '../../stores/AuthContext'
import { totalQueFaltaPagar } from './calcularDivida'
import { createDivida, deleteDivida, listDividas, pagarParcela } from './debtsService'
import type { Divida, DividaInput } from './types'

export function useDividas() {
  const { session } = useSession()
  const [dividas, setDividas] = useState<Divida[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    if (!session) return
    setIsLoading(true)
    try {
      setDividas(await listDividas(session.user.id))
      setError(null)
    } catch (err) {
      console.error('[useDividas] falha ao carregar dívidas:', err)
      setError('Não foi possível carregar suas dívidas.')
    } finally {
      setIsLoading(false)
    }
  }, [session])

  useFocusEffect(
    useCallback(() => {
      carregar()
    }, [carregar])
  )

  async function adicionar(input: DividaInput) {
    if (!session) return
    await createDivida(session.user.id, input)
    await carregar()
  }

  async function remover(id: string) {
    await deleteDivida(id)
    await carregar()
  }

  async function pagar(id: string) {
    await pagarParcela(id)
    await carregar()
  }

  return { dividas, totalQueFalta: totalQueFaltaPagar(dividas), isLoading, error, adicionar, remover, pagar }
}
