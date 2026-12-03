import { Platform, useColorScheme } from 'react-native'

// na web o NativeWind fica no tema claro (darkMode 'class' sem a classe "dark"),
// então as cores passadas por prop (barra de abas, cabeçalho) seguem o mesmo tema
export function useTemaEscuro() {
  const esquema = useColorScheme()
  return Platform.OS !== 'web' && esquema === 'dark'
}
