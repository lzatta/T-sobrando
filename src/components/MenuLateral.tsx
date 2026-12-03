import { useRouter } from 'expo-router'
import { useEffect, useRef } from 'react'
import { Animated, Dimensions, Modal, Pressable, Text, View } from 'react-native'
import { useSignOut } from '../features/auth/useSignOut'
import { useEvolucao } from '../features/gamification/useEvolucao'
import { useSession } from '../stores/AuthContext'
import { useMenuLateral } from '../stores/MenuLateralContext'
import { DEGRADE_DA_MARCA, fundoDegrade } from '../utils/degrade'
import { BarraPercentual } from './BarraPercentual'
import { Icone, type NomeIcone } from './Icone'

const LARGURA_MENU = Math.min(Dimensions.get('window').width * 0.8, 320)

const LINKS: { href: string; label: string; icone: NomeIcone }[] = [
  { href: '/(app)/evolucao', label: 'Sua evolução', icone: 'trophy-outline' },
  { href: '/(app)/transacoes', label: 'Transações', icone: 'list-outline' },
  { href: '/(app)/cartoes', label: 'Cartões e boletos', icone: 'card-outline' },
  { href: '/(app)/dividas', label: 'Dívidas', icone: 'trending-down-outline' },
  { href: '/(app)/patrimonio', label: 'Patrimônio', icone: 'wallet-outline' },
  { href: '/(app)/extrato-instituicao', label: 'Extrato por banco', icone: 'business-outline' },
  { href: '/(app)/categorias', label: 'Categorias', icone: 'pricetags-outline' },
  { href: '/(app)/configuracoes', label: 'Configurações', icone: 'settings-outline' },
]

export function MenuLateral() {
  const { aberto, fechar } = useMenuLateral()
  const { session } = useSession()
  const { submit: sair, isSigningOut } = useSignOut()
  const router = useRouter()
  const posicaoX = useRef(new Animated.Value(-LARGURA_MENU)).current
  const { evolucao, carregar } = useEvolucao()

  useEffect(() => {
    if (aberto) carregar()
  }, [aberto, carregar])

  useEffect(() => {
    Animated.timing(posicaoX, {
      toValue: aberto ? 0 : -LARGURA_MENU,
      duration: 220,
      useNativeDriver: true,
    }).start()
  }, [aberto, posicaoX])

  function navegar(href: string) {
    fechar()
    router.push(href as never)
  }

  const inicial = session?.user.email?.charAt(0).toUpperCase() ?? '?'

  return (
    <Modal visible={aberto} transparent animationType="none" onRequestClose={fechar}>
      <Pressable className="flex-1 bg-black/50" onPress={fechar}>
        <Animated.View
          style={{ width: LARGURA_MENU, transform: [{ translateX: posicaoX }] }}
          className="h-full bg-surface pt-64 dark:bg-surface-dark"
        >
          <Pressable onPress={(event) => event.stopPropagation()} className="flex-1 gap-24 px-16 pb-48">
            <View className="flex-row items-start justify-between px-8">
              <View
                className="h-[52px] w-[52px] items-center justify-center rounded-full bg-primary"
                style={fundoDegrade(DEGRADE_DA_MARCA)}
              >
                <Text className="text-xl font-bold text-surface">{inicial}</Text>
              </View>
              <Pressable onPress={fechar} hitSlop={12} accessibilityLabel="Fechar menu" className="active:opacity-60">
                <Icone nome="close" tamanho={26} className="text-text-secondary dark:text-text-secondary-dark" />
              </Pressable>
            </View>

            <View className="gap-8 px-8">
              <Text className="text-text-primary dark:text-text-primary-dark" numberOfLines={1}>
                {session?.user.email}
              </Text>
              {evolucao ? (
                <Pressable onPress={() => navegar('/(app)/evolucao')} className="gap-8 active:opacity-60">
                  <View className="flex-row items-center gap-8">
                    <Icone nome="star" tamanho={16} className="text-game dark:text-game-dark" />
                    <Text className="font-semibold text-text-primary dark:text-text-primary-dark">
                      Nível {evolucao.nivel} · {evolucao.xp} XP
                    </Text>
                  </View>
                  <BarraPercentual
                    tom="game"
                    percentual={(evolucao.xpDoNivelAtual / evolucao.xpParaProximoNivel) * 100}
                  />
                </Pressable>
              ) : null}
            </View>

            <View className="gap-4">
              {LINKS.map((link) => (
                <Pressable
                  key={link.href}
                  onPress={() => navegar(link.href)}
                  className="flex-row items-center gap-16 rounded px-8 py-12 active:bg-background dark:active:bg-background-dark"
                >
                  <Icone nome={link.icone} tamanho={22} className="text-primary dark:text-primary-dark" />
                  <Text className="text-base text-text-primary dark:text-text-primary-dark">{link.label}</Text>
                </Pressable>
              ))}
            </View>

            <View className="flex-1 justify-end">
              <Pressable
                onPress={sair}
                disabled={isSigningOut}
                className="flex-row items-center gap-16 px-8 py-12 active:opacity-60"
              >
                <Icone nome="log-out-outline" tamanho={22} className="text-error dark:text-error-dark" />
                <Text className="text-base text-error dark:text-error-dark">{isSigningOut ? 'Saindo...' : 'Sair'}</Text>
              </Pressable>
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  )
}
