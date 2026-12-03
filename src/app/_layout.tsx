import '../../global.css'
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router'
import { colorScheme } from 'nativewind'
import { Platform } from 'react-native'
import { useTemaEscuro } from '../hooks/useTemaEscuro'
import { AuthProvider } from '../stores/AuthContext'

// no PC o app abre no tema escuro (decisão do Product Owner, visual do Vaulta)
// a classe "dark" na página é o que liga os estilos dark: do NativeWind no navegador
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.documentElement.classList.add('dark')
  colorScheme.set('dark')
}

// o fundo da navegação aparece nas laterais do conteúdo centralizado no PC:
// precisa ser a mesma cor do app, senão vira faixa branca
const TEMA_ESCURO = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: '#060C18', card: '#060C18', border: '#1B2A45', primary: '#4DA8FF' },
}
const TEMA_CLARO = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: '#EEF3F9', card: '#EEF3F9', border: '#DFE7F1', primary: '#0A6CB0' },
}

export default function RootLayout() {
  const escuro = useTemaEscuro()

  return (
    <ThemeProvider value={escuro ? TEMA_ESCURO : TEMA_CLARO}>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthProvider>
    </ThemeProvider>
  )
}
