import { Platform, useColorScheme } from 'react-native'

// no PC (web) o tema escuro é o padrão; no celular segue o tema do sistema
export function useTemaEscuro() {
  const esquema = useColorScheme()
  return Platform.OS === 'web' || esquema === 'dark'
}
