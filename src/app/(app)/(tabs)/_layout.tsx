import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'
import { Tabs } from 'expo-router/js-tabs'
import type { ColorValue } from 'react-native'
import { BotaoMenuFlutuante } from '../../../components/BotaoMenuFlutuante'
import { BotaoTabCentral } from '../../../components/BotaoTabCentral'
import type { NomeIcone } from '../../../components/Icone'
import { MenuLateral } from '../../../components/MenuLateral'
import { LARGURA_MAXIMA_DO_CONTEUDO, useTelaLarga } from '../../../hooks/useTelaLarga'
import { useTemaEscuro } from '../../../hooks/useTemaEscuro'
import { MenuLateralProvider } from '../../../stores/MenuLateralContext'

// cores da barra de abas: o tab bar recebe cor por prop, não por className
const CORES_DA_BARRA = {
  light: { ativa: '#0A6CB0', inativa: '#5A6B80', fundo: '#FFFFFF', borda: '#E1E9F0' },
  dark: { ativa: '#5BB8F2', inativa: '#93A4B8', fundo: '#132030', borda: '#22324A' },
}

function iconeDaAba(ativo: NomeIcone, inativo: NomeIcone) {
  return function IconeDaAba({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <Ionicons name={focused ? ativo : inativo} size={24} color={color as string} />
  }
}

export default function TabsLayout() {
  const router = useRouter()
  const cores = CORES_DA_BARRA[useTemaEscuro() ? 'dark' : 'light']
  // no PC as abas viram menu lateral fixo e o conteúdo fica centralizado
  const telaLarga = useTelaLarga()

  return (
    <MenuLateralProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: cores.ativa,
          tabBarInactiveTintColor: cores.inativa,
          tabBarStyle: { backgroundColor: cores.fundo, borderTopColor: cores.borda, borderRightColor: cores.borda },
          tabBarPosition: telaLarga ? 'left' : 'bottom',
          tabBarVariant: telaLarga ? 'material' : 'uikit',
          sceneStyle: telaLarga
            ? { width: '100%', maxWidth: LARGURA_MAXIMA_DO_CONTEUDO, alignSelf: 'center', backgroundColor: 'transparent' }
            : undefined,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: iconeDaAba('home', 'home-outline') }} />
        <Tabs.Screen name="habitos" options={{ title: 'Hábitos', tabBarIcon: iconeDaAba('leaf', 'leaf-outline') }} />
        <Tabs.Screen
          name="nova-transacao-atalho"
          options={{ title: '', tabBarButton: BotaoTabCentral }}
          listeners={{
            tabPress: (event) => {
              event.preventDefault()
              router.push('/(app)/nova-transacao')
            },
          }}
        />
        <Tabs.Screen name="metas" options={{ title: 'Metas', tabBarIcon: iconeDaAba('flag', 'flag-outline') }} />
        <Tabs.Screen
          name="desafios"
          options={{ title: 'Desafios', tabBarIcon: iconeDaAba('trophy', 'trophy-outline') }}
        />
      </Tabs>
      {/* no PC o menu lateral fixo (no layout de fora) substitui a bolinha e a gaveta */}
      {telaLarga ? null : <BotaoMenuFlutuante />}
      {telaLarga ? null : <MenuLateral />}
    </MenuLateralProvider>
  )
}
