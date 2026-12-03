import { Image, Text, View } from 'react-native'

// logo da apresentação: "TÁ" em cima, "SOBRANDO" embaixo, com a Sobrinha ao lado
export function MarcaTaSobrando({ subtitulo }: { subtitulo?: string }) {
  return (
    <View className="items-center gap-12">
      <View className="flex-row items-center gap-16">
        <View>
          <Text className="text-4xl font-black text-primary dark:text-primary-dark">TÁ</Text>
          <Text className="-mt-8 text-4xl font-black text-primary dark:text-primary-dark">SOBRANDO</Text>
        </View>
        <Image source={require('../../assets/sobrinha.png')} style={{ width: 70, height: 96 }} resizeMode="contain" />
      </View>
      {subtitulo ? (
        <Text className="text-center text-text-secondary dark:text-text-secondary-dark">{subtitulo}</Text>
      ) : null}
    </View>
  )
}
