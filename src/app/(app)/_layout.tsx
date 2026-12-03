import { Stack } from 'expo-router'
import { View } from 'react-native'
import { BotaoAjuda } from '../../components/BotaoAjuda'
import { MenuLateralFixo } from '../../components/MenuLateralFixo'
import type { TelaComAjuda } from '../../constants/ajuda'
import {
  LARGURA_MAXIMA_DE_TELA_DE_CADASTRO,
  LARGURA_MAXIMA_DO_CONTEUDO,
  useTelaLarga,
} from '../../hooks/useTelaLarga'
import { useTemaEscuro } from '../../hooks/useTemaEscuro'

// o cabeçalho nativo recebe cor por prop, não por className
const CORES_DO_CABECALHO = {
  light: { fundo: '#EEF3F9', texto: '#0B2440' },
  dark: { fundo: '#060C18', texto: '#F2F6FC' },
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
  const colunaDeCadastro = telaLarga
    ? ({ width: '100%', maxWidth: LARGURA_MAXIMA_DE_TELA_DE_CADASTRO, alignSelf: 'center' } as const)
    : undefined

  const pilha = (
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
      <Stack.Screen
        name="nova-transacao"
        options={{ headerShown: true, title: 'Nova transação', contentStyle: colunaDeCadastro }}
      />
      <Stack.Screen name="transacoes" options={comAjuda('Transações', 'transacoes')} />
      <Stack.Screen name="cartoes" options={comAjuda('Cartões e boletos', 'cartoes')} />
      <Stack.Screen name="categorias" options={comAjuda('Categorias', 'categorias')} />
      <Stack.Screen name="extrato-instituicao" options={comAjuda('Extrato por banco', 'extrato')} />
      <Stack.Screen name="evolucao" options={comAjuda('Sua evolução', 'evolucao')} />
      <Stack.Screen name="dividas" options={comAjuda('Dívidas', 'dividas')} />
      <Stack.Screen name="patrimonio" options={comAjuda('Patrimônio', 'patrimonio')} />
      <Stack.Screen name="nova-meta" options={{ headerShown: true, title: 'Nova meta', contentStyle: colunaDeCadastro }} />
      <Stack.Screen name="configuracoes" options={{ headerShown: true, title: 'Configurações' }} />
    </Stack>
  )

  if (!telaLarga) return pilha

  // no PC o menu fica fora da pilha de telas, então continua visível em todas elas
  return (
    <View className="flex-1 flex-row bg-background dark:bg-background-dark">
      <MenuLateralFixo />
      <View className="flex-1">{pilha}</View>
    </View>
  )
}
