import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { useSession } from '../../stores/AuthContext'
import { simularTroca } from './calcularInsight'
import { getInsight } from './insightsService'
import type { FracaoTroca, Insight } from './types'

export function useInsight() {
  const { session } = useSession()
  const [insight, setInsight] = useState<Insight | null>(null)
  const [fracao, setFracao] = useState<FracaoTroca>('0.25')

  useFocusEffect(
    useCallback(() => {
      if (!session) return
      getInsight(session.user.id)
        .then(setInsight)
        // insight é complemento do dashboard: se falhar, o card só não aparece
        .catch((err) => console.error('[useInsight] falha ao calcular insight:', err))
    }, [session])
  )

  const simulacao = insight ? simularTroca(insight, fracao) : null

  return { insight, fracao, setFracao, simulacao }
}
