import { useColorScheme } from 'nativewind'

// o tema efetivo (preferência do usuário ou do sistema), o mesmo que os estilos dark: usam
export function useTemaEscuro() {
  return useColorScheme().colorScheme === 'dark'
}
