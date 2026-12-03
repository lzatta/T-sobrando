import { useCallback, useState } from 'react'
import { useSession } from '../../stores/AuthContext'
import { getEvolucao } from './gamificationService'
import type { Evolucao } from './types'

export function useEvolucao() {
  const { session } = useSession()
  const [evolucao, setEvolucao] = useState<Evolucao | null>(null)
  const [error, setError] = useState<string | null>(null)

  const carregar = useCallback(async () => {
    if (!session) return
    try {
      setEvolucao(await getEvolucao(session.user.id))
      setError(null)
    } catch (err) {
      console.error('[useEvolucao] falha ao calcular evolução:', err)
      setError('Não foi possível carregar sua evolução.')
    }
  }, [session])

  return { evolucao, error, carregar }
}
