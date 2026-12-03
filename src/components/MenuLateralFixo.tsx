import { usePathname, useRouter } from 'expo-router'
import { useEffect } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { NAVEGACAO_CONTA, NAVEGACAO_PRINCIPAL, NAVEGACAO_SECUNDARIA, type ItemDeNavegacao } from '../constants/navegacao'
import { useSignOut } from '../features/auth/useSignOut'
import { useEvolucao } from '../features/gamification/useEvolucao'
import { useSession } from '../stores/AuthContext'
import { DEGRADE_DA_MARCA, fundoDegrade } from '../utils/degrade'
import { BarraPercentual } from './BarraPercentual'
import { Icone } from './Icone'
import { Sobrinha } from './Sobrinha'

export const LARGURA_DO_MENU_FIXO = 264

function ItemDoMenu({ item, ativo, onPress }: { item: ItemDeNavegacao; ativo: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityState={{ selected: ativo }}
      className={`flex-row items-center gap-12 rounded px-12 py-8 active:opacity-70 ${
        ativo ? 'border-l-2 border-primary bg-primary/5 dark:border-primary-dark dark:bg-white/5' : 'border-l-2 border-transparent'
      }`}
    >
      <Icone
        nome={item.icone}
        tamanho={20}
        className={ativo ? 'text-primary dark:text-primary-dark' : 'text-text-secondary dark:text-text-secondary-dark'}
      />
      <Text
        className={
          ativo
            ? 'font-semibold text-primary dark:text-primary-dark'
            : 'text-text-primary dark:text-text-primary-dark'
        }
      >
        {item.label}
      </Text>
    </Pressable>
  )
}

// menu do PC (desenho do Miro): marca, perfil com nível e XP, todas as seções e Sair embaixo
export function MenuLateralFixo() {
  const router = useRouter()
  const pathname = usePathname()
  const { session } = useSession()
  const { submit: sair, isSigningOut } = useSignOut()
  const { evolucao, carregar } = useEvolucao()

  useEffect(() => {
    carregar()
  }, [pathname, carregar])

  const inicial = session?.user.email?.charAt(0).toUpperCase() ?? '?'
  const ir = (href: string) => router.navigate(href as never)

  return (
    <View
      style={{ width: LARGURA_DO_MENU_FIXO }}
      className="border-r border-border bg-background dark:border-white/5 dark:bg-background-dark"
    >
      <ScrollView contentContainerClassName="grow gap-24 px-16 py-24" showsVerticalScrollIndicator={false}>
        <View className="flex-row items-center gap-8 px-8">
          <Sobrinha tamanho={48} />
          <Text className="text-lg font-black text-primary dark:text-primary-dark">TÁ SOBRANDO</Text>
        </View>

        <Pressable onPress={() => ir('/evolucao')} className="gap-8 rounded bg-background p-12 active:opacity-70 dark:bg-background-dark">
          <View className="flex-row items-center gap-12">
            <View
              className="h-[40px] w-[40px] items-center justify-center rounded-full bg-primary"
              style={fundoDegrade(DEGRADE_DA_MARCA)}
            >
              <Text className="font-bold text-surface">{inicial}</Text>
            </View>
            <View className="flex-1">
              <Text className="text-sm text-text-primary dark:text-text-primary-dark" numberOfLines={1}>
                {session?.user.email}
              </Text>
              {evolucao ? (
                <Text className="text-xs font-semibold text-game dark:text-game-dark">
                  Nível {evolucao.nivel} · {evolucao.xp} XP
                </Text>
              ) : null}
            </View>
          </View>
          {evolucao ? (
            <BarraPercentual tom="game" percentual={(evolucao.xpDoNivelAtual / evolucao.xpParaProximoNivel) * 100} />
          ) : null}
        </Pressable>

        <Pressable
          onPress={() => router.push('/(app)/nova-transacao')}
          accessibilityRole="button"
          className="flex-row items-center justify-center gap-8 rounded-full bg-primary py-12 active:opacity-80 dark:bg-primary-dark"
        >
          <Icone nome="add" tamanho={20} className="text-surface dark:text-background-dark" />
          <Text className="font-semibold text-surface dark:text-background-dark">Nova transação</Text>
        </Pressable>

        <View className="gap-4">
          {NAVEGACAO_PRINCIPAL.map((item) => (
            <ItemDoMenu key={item.href} item={item} ativo={pathname === item.href} onPress={() => ir(item.href)} />
          ))}
        </View>

        <View className="gap-4">
          <Text className="px-12 text-xs font-bold uppercase text-text-secondary dark:text-text-secondary-dark">Finanças</Text>
          {NAVEGACAO_SECUNDARIA.map((item) => (
            <ItemDoMenu key={item.href} item={item} ativo={pathname === item.href} onPress={() => ir(item.href)} />
          ))}
        </View>

        <View className="flex-1 justify-end gap-4">
          <ItemDoMenu item={NAVEGACAO_CONTA} ativo={pathname === NAVEGACAO_CONTA.href} onPress={() => ir(NAVEGACAO_CONTA.href)} />
          <Pressable
            onPress={sair}
            disabled={isSigningOut}
            className="flex-row items-center gap-12 rounded px-12 py-8 active:opacity-70"
          >
            <Icone nome="log-out-outline" tamanho={20} className="text-error dark:text-error-dark" />
            <Text className="text-error dark:text-error-dark">{isSigningOut ? 'Saindo...' : 'Sair'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  )
}
