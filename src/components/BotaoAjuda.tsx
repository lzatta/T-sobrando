import { useState } from 'react'
import { Image, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { AJUDA, type TelaComAjuda } from '../constants/ajuda'
import { Icone } from './Icone'

export function BotaoAjuda({ tela }: { tela: TelaComAjuda }) {
  const [aberto, setAberto] = useState(false)
  const ajuda = AJUDA[tela]

  return (
    <>
      <Pressable
        onPress={() => setAberto(true)}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={`Como usar: ${ajuda.titulo}`}
        className="active:opacity-60"
      >
        <Icone nome="help-circle-outline" tamanho={26} className="text-text-secondary dark:text-text-secondary-dark" />
      </Pressable>

      <Modal visible={aberto} transparent animationType="slide" onRequestClose={() => setAberto(false)}>
        <Pressable className="flex-1 justify-end bg-black/50" onPress={() => setAberto(false)}>
          <Pressable className="max-h-[80%] rounded-t-lg bg-surface pb-48 dark:bg-surface-dark">
            <View className="items-center py-12">
              <View className="h-4 w-[40px] rounded-full bg-border dark:bg-border-dark" />
            </View>
            <ScrollView contentContainerClassName="gap-16 px-24">
              <View className="flex-row items-center gap-12">
                <Image source={require('../../assets/sobrinha.png')} style={{ width: 53, height: 72 }} resizeMode="contain" />
                <View className="flex-1 gap-4">
                  <Text className="text-xs font-semibold text-accent">A Sobrinha explica</Text>
                  <Text className="text-xl font-bold text-text-primary dark:text-text-primary-dark">{ajuda.titulo}</Text>
                </View>
              </View>
              {ajuda.itens.map((item) => (
                <View key={item.titulo} className="gap-4">
                  <Text className="font-semibold text-text-primary dark:text-text-primary-dark">{item.titulo}</Text>
                  <Text className="leading-[22px] text-text-secondary dark:text-text-secondary-dark">{item.texto}</Text>
                </View>
              ))}
              <Pressable
                onPress={() => setAberto(false)}
                className="mt-8 items-center rounded bg-primary py-12 active:opacity-80 dark:bg-primary-dark"
              >
                <Text className="font-semibold text-surface dark:text-background-dark">Entendi</Text>
              </Pressable>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  )
}
