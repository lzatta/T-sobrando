import { Text, View } from 'react-native'
import type { TelaComAjuda } from '../constants/ajuda'
import { useTelaLarga } from '../hooks/useTelaLarga'
import { BotaoAjuda } from './BotaoAjuda'

type CabecalhoDaAbaProps = {
  titulo: string
  subtitulo?: string
  ajuda: TelaComAjuda
}

export function CabecalhoDaAba({ titulo, subtitulo, ajuda }: CabecalhoDaAbaProps) {
  // no celular o canto direito fica para o botão de menu flutuante
  const telaLarga = useTelaLarga()

  return (
    <View className="flex-row items-center justify-between gap-16">
      <View className="flex-1 gap-4">
        <Text className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{titulo}</Text>
        {subtitulo ? <Text className="text-text-secondary dark:text-text-secondary-dark">{subtitulo}</Text> : null}
      </View>
      <View className={telaLarga ? '' : 'mr-[56px]'}>
        <BotaoAjuda tela={ajuda} />
      </View>
    </View>
  )
}
