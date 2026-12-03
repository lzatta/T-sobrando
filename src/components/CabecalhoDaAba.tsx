import { Text, View } from 'react-native'
import type { TelaComAjuda } from '../constants/ajuda'
import { BotaoAjuda } from './BotaoAjuda'
import { BotaoMenu } from './BotaoMenu'

type CabecalhoDaAbaProps = {
  titulo: string
  subtitulo?: string
  ajuda: TelaComAjuda
}

export function CabecalhoDaAba({ titulo, subtitulo, ajuda }: CabecalhoDaAbaProps) {
  return (
    <View className="flex-row items-center justify-between gap-16">
      <View className="flex-1 gap-4">
        <Text className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{titulo}</Text>
        {subtitulo ? <Text className="text-text-secondary dark:text-text-secondary-dark">{subtitulo}</Text> : null}
      </View>
      <View className="flex-row items-center gap-16">
        <BotaoAjuda tela={ajuda} />
        <BotaoMenu />
      </View>
    </View>
  )
}
