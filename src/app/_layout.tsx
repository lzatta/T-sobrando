import '../../global.css'
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router'
import { useTemaEscuro } from '../hooks/useTemaEscuro'
import { AuthProvider } from '../stores/AuthContext'
import { TemaProvider } from '../stores/TemaContext'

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

function Navegacao() {
  const escuro = useTemaEscuro()

  return (
    <ThemeProvider value={escuro ? TEMA_ESCURO : TEMA_CLARO}>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthProvider>
    </ThemeProvider>
  )
}

export default function RootLayout() {
  return (
    <TemaProvider>
      <Navegacao />
    </TemaProvider>
  )
}
