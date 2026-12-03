import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { useSession } from '../../stores/AuthContext'
import { createCartao, deleteCartao, getPainelDeContas, pagarFatura } from './cardsService'
import type { Cartao, CartaoInput, Fatura, PainelDeContas } from './types'

const PAINEL_VAZIO: PainelDeContas = { faturas: [], boletos: [], comprasEmAberto: [], avisos: [] }

export function useCartoes() {
  const { session } = useSession()
  const [cartoes, setCartoes] = useState<Cartao[]>([])
  const [painel, setPainel] = useState<PainelDeContas>(PAINEL_VAZIO)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    if (!session) return
    setIsLoading(true)
    try {
      const dados = await getPainelDeContas(session.user.id)
      setCartoes(dados.cartoes)
      setPainel(dados.painel)
      setError(null)
    } catch (err) {
      console.error('[useCartoes] falha ao carregar cartões e boletos:', err)
      setError('Não foi possível carregar seus cartões e boletos.')
    } finally {
      setIsLoading(false)
    }
  }, [session])

  useFocusEffect(
    useCallback(() => {
      carregar()
    }, [carregar])
  )

  async function adicionarCartao(input: CartaoInput) {
    if (!session) return
    await createCartao(session.user.id, input)
    await carregar()
  }

  async function removerCartao(id: string) {
    const resultado = await deleteCartao(id)
    if (resultado.excluido) await carregar()
    return resultado
  }

  async function pagar(fatura: Fatura) {
    await pagarFatura(fatura.cartao.id, fatura.vencimento)
    await carregar()
  }

  return { cartoes, painel, isLoading, error, adicionarCartao, removerCartao, pagar }
}
