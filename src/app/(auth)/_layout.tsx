import { Stack } from 'expo-router'
import { LARGURA_MAXIMA_DO_FORMULARIO } from '../../hooks/useTelaLarga'

// no PC, login e cadastro ficam numa coluna no centro, não esticados na tela inteira
const COLUNA_CENTRAL = { width: '100%', maxWidth: LARGURA_MAXIMA_DO_FORMULARIO, alignSelf: 'center' } as const

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: COLUNA_CENTRAL }} />
}
