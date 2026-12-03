import '../../global.css'
import { Stack } from 'expo-router'
import { colorScheme } from 'nativewind'
import { Platform } from 'react-native'
import { AuthProvider } from '../stores/AuthContext'

// no PC o app abre no tema escuro (decisão do Product Owner, visual do Vaulta)
// a classe "dark" na página é o que liga os estilos dark: do NativeWind no navegador
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.documentElement.classList.add('dark')
  colorScheme.set('dark')
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AuthProvider>
  )
}
