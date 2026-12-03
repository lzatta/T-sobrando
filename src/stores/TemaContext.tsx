import AsyncStorage from '@react-native-async-storage/async-storage'
import { colorScheme } from 'nativewind'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Platform } from 'react-native'

export type PreferenciaDeTema = 'automatico' | 'claro' | 'escuro'

const CHAVE = 'ta-sobrando:tema'
// PC abre claro (decisão do Product Owner); celular segue o tema do sistema
const PADRAO: PreferenciaDeTema = Platform.OS === 'web' ? 'claro' : 'automatico'

function aplicar(preferencia: PreferenciaDeTema) {
  colorScheme.set(preferencia === 'automatico' ? 'system' : preferencia === 'escuro' ? 'dark' : 'light')
  // no navegador os estilos dark: dependem da classe "dark" na página
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const escuro =
      preferencia === 'escuro' ||
      (preferencia === 'automatico' && window.matchMedia?.('(prefers-color-scheme: dark)').matches)
    document.documentElement.classList.toggle('dark', Boolean(escuro))
  }
}

type TemaContextValue = {
  preferencia: PreferenciaDeTema
  mudarPreferencia: (preferencia: PreferenciaDeTema) => void
}

const TemaContext = createContext<TemaContextValue | null>(null)

export function TemaProvider({ children }: { children: ReactNode }) {
  const [preferencia, setPreferencia] = useState<PreferenciaDeTema>(PADRAO)

  useEffect(() => {
    aplicar(PADRAO)
    AsyncStorage.getItem(CHAVE)
      .then((salva) => {
        if (salva === 'automatico' || salva === 'claro' || salva === 'escuro') {
          setPreferencia(salva)
          aplicar(salva)
        }
      })
      .catch((err) => console.error('[TemaContext] falha ao ler o tema salvo:', err))
  }, [])

  function mudarPreferencia(nova: PreferenciaDeTema) {
    setPreferencia(nova)
    aplicar(nova)
    AsyncStorage.setItem(CHAVE, nova).catch((err) => console.error('[TemaContext] falha ao salvar o tema:', err))
  }

  return <TemaContext.Provider value={{ preferencia, mudarPreferencia }}>{children}</TemaContext.Provider>
}

export function useTema() {
  const contexto = useContext(TemaContext)
  if (!contexto) throw new Error('useTema precisa estar dentro de TemaProvider')
  return contexto
}
