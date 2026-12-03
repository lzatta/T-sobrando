import { useEffect } from 'react'
import { Image, type ImageSourcePropType } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'

export type PoseDaSobrinha = 'tranquila' | 'acenando' | 'pensando' | 'comemorando'

// cada pose aponta para uma ilustração; por enquanto todas usam a original da
// apresentação. Quando chegarem as imagens novas, é só trocar o arquivo aqui.
const ILUSTRACOES: Record<PoseDaSobrinha, ImageSourcePropType> = {
  tranquila: require('../../assets/sobrinha.png'),
  acenando: require('../../assets/sobrinha.png'),
  pensando: require('../../assets/sobrinha.png'),
  comemorando: require('../../assets/sobrinha.png'),
}

// proporção da ilustração original (largura / altura)
const PROPORCAO = 356 / 485

type SobrinhaProps = {
  pose?: PoseDaSobrinha
  // altura em pixels
  tamanho?: number
}

export function Sobrinha({ pose = 'tranquila', tamanho = 140 }: SobrinhaProps) {
  const flutuacao = useSharedValue(0)
  const pulo = useSharedValue(0)

  useEffect(() => {
    flutuacao.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true)
  }, [flutuacao])

  // comemorando: um pulinho de vez em quando, além da flutuação
  useEffect(() => {
    pulo.value = 0
    if (pose !== 'comemorando') return
    pulo.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 240, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 260, easing: Easing.in(Easing.quad) }),
        withTiming(0, { duration: 1400 })
      ),
      -1
    )
  }, [pose, pulo])

  const estiloAnimado = useAnimatedStyle(() => ({
    transform: [
      { translateY: -flutuacao.value * tamanho * 0.03 - pulo.value * tamanho * 0.1 },
      { rotate: `${(flutuacao.value - 0.5) * 3}deg` },
    ],
  }))

  return (
    <Animated.View style={estiloAnimado} accessibilityLabel="Sobrinha">
      <Image source={ILUSTRACOES[pose]} style={{ height: tamanho, width: tamanho * PROPORCAO }} resizeMode="contain" />
    </Animated.View>
  )
}
