import { Stack } from 'expo-router'
import { BotaoAjuda } from '../../components/BotaoAjuda'
import type { TelaComAjuda } from '../../constants/ajuda'
import { LARGURA_MAXIMA_DO_CONTEUDO, useTelaLarga } from '../../hooks/useTelaLarga'
import { useTemaEscuro } from '../../hooks/useTemaEscuro'

// o cabeçalho nativo recebe cor por prop, não por className
const CORES_DO_CABECALHO = {
  light: { fundo: '#F4F8FB', texto: '#0B2440' },
  dark: { fundo: '#0B1420', texto: '#EEF4FA' },
}

function comAjuda(titulo: string, tela: TelaComAjuda) {
  return { headerShown: true, title: titulo, headerRight: () => <BotaoAjuda tela={tela} /> }
}

export default function AppLayout() {
  const cores = CORES_DO_CABECALHO[useTemaEscuro() ? 'dark' : 'light']
  const telaLarga = useTelaLarga()
  const coluna = telaLarga
    ? ({ width: '100%', maxWidth: LARGURA_MAXIMA_DO_CONTEUDO, alignSelf: 'center' } as const)
    : undefined

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerTransparent: false,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: cores.fundo },
        headerTintColor: cores.texto,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: coluna,
      }}
    >
      {/* as abas cuidam da própria largura (menu lateral + conteúdo centralizado) */}
      <Stack.Screen name="(tabs)" options={{ contentStyle: {} }} />
      <Stack.Screen name="nova-transacao" options={{ headerShown: true, title: 'Nova transação' }} />
      <Stack.Screen name="transacoes" options={comAjuda('Transações', 'transacoes')} />
      <Stack.Screen name="cartoes" options={comAjuda('Cartões e boletos', 'cartoes')} />
      <Stack.Screen name="categorias" options={comAjuda('Categorias', 'categorias')} />
      <Stack.Screen name="extrato-instituicao" options={comAjuda('Extrato por banco', 'extrato')} />
      <Stack.Screen name="evolucao" options={comAjuda('Sua evolução', 'evolucao')} />
      <Stack.Screen name="dividas" options={comAjuda('Dívidas', 'dividas')} />
      <Stack.Screen name="patrimonio" options={comAjuda('Patrimônio', 'patrimonio')} />
      <Stack.Screen name="nova-meta" options={{ headerShown: true, title: 'Nova meta' }} />
      <Stack.Screen name="configuracoes" options={{ headerShown: true, title: 'Configurações' }} />
    </Stack>
  )
}
