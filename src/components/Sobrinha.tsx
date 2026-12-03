import { useEffect } from 'react'
import { Text, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'

export type PoseDaSobrinha = 'tranquila' | 'acenando' | 'pensando' | 'comemorando'

type SobrinhaProps = {
  pose?: PoseDaSobrinha
  // altura total em pixels; o desenho inteiro escala a partir dela
  tamanho?: number
}

// cores da Sobrinha da apresentação: nota verde-água com contorno azul-marinho
const COR = {
  nota: '#8FE3D9',
  notaClara: '#B4F0E8',
  detalhe: '#3FB3A6',
  contorno: '#0B3550',
  olho: '#FFFFFF',
}

const DURACAO_DA_FLUTUACAO = 1600
const INTERVALO_DA_PISCADA = 3800

// desenhada com formas simples (sem imagem), para poder mudar de pose e se mexer
export function Sobrinha({ pose = 'tranquila', tamanho = 140 }: SobrinhaProps) {
  const s = tamanho / 140
  const flutuacao = useSharedValue(0)
  const piscada = useSharedValue(1)
  const braco = useSharedValue(0)
  const pulo = useSharedValue(0)

  useEffect(() => {
    flutuacao.value = withRepeat(
      withTiming(1, { duration: DURACAO_DA_FLUTUACAO, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    )
    piscada.value = withRepeat(
      withSequence(
        withDelay(INTERVALO_DA_PISCADA, withTiming(0.1, { duration: 90 })),
        withTiming(1, { duration: 120 })
      ),
      -1
    )
  }, [flutuacao, piscada])

  useEffect(() => {
    braco.value = 0
    pulo.value = 0
    if (pose === 'acenando') {
      braco.value = withRepeat(withTiming(1, { duration: 420, easing: Easing.inOut(Easing.quad) }), -1, true)
    }
    if (pose === 'comemorando') {
      pulo.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 260, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 260, easing: Easing.in(Easing.quad) }),
          withDelay(500, withTiming(0, { duration: 1 }))
        ),
        -1
      )
    }
  }, [pose, braco, pulo])

  const corpoAnimado = useAnimatedStyle(() => ({
    transform: [
      { translateY: -flutuacao.value * 5 * s - pulo.value * 18 * s },
      { rotate: pose === 'pensando' ? '-8deg' : '-4deg' },
    ],
  }))
  const olhosAnimados = useAnimatedStyle(() => ({ transform: [{ scaleY: piscada.value }] }))
  const bracoDireitoAnimado = useAnimatedStyle(() => ({
    transform: [{ rotate: pose === 'acenando' ? `${-150 + braco.value * 30}deg` : rotacaoDoBraco(pose, 'direito') }],
  }))
  const bracoEsquerdoAnimado = useAnimatedStyle(() => ({
    transform: [{ rotate: rotacaoDoBraco(pose, 'esquerdo') }],
  }))
  const sombraAnimada = useAnimatedStyle(() => ({
    transform: [{ scaleX: 1 - flutuacao.value * 0.12 - pulo.value * 0.3 }],
    opacity: 0.25 - pulo.value * 0.12,
  }))

  const olharPraCima = pose === 'pensando'
  const contorno = 3 * s

  return (
    <View style={{ width: tamanho * 0.86, height: tamanho, alignItems: 'center' }} accessibilityLabel="Sobrinha">
      {pose === 'pensando' ? (
        <View style={{ position: 'absolute', top: 0, right: 2 * s, alignItems: 'flex-end', gap: 3 * s }}>
          <View style={estiloBolha(s, 14)} />
          <View style={[estiloBolha(s, 9), { marginRight: 10 * s }]} />
          <View style={[estiloBolha(s, 6), { marginRight: 16 * s }]} />
        </View>
      ) : null}
      <Animated.View style={[{ alignItems: 'center', marginTop: pose === 'pensando' ? 14 * s : 0 }, corpoAnimado]}>
        {/* braços atrás do corpo, presos pelo ombro */}
        <Animated.View style={[estiloBraco(s, contorno, 'esquerdo'), bracoEsquerdoAnimado]}>
          <View style={estiloMao(s, contorno)} />
        </Animated.View>
        <Animated.View
          style={[estiloBraco(s, contorno, 'direito'), pose === 'pensando' ? { zIndex: 2 } : null, bracoDireitoAnimado]}
        >
          <View style={estiloMao(s, contorno)} />
        </Animated.View>

        {/* a nota */}
        <View
          style={{
            width: 76 * s,
            height: 100 * s,
            borderRadius: 10 * s,
            borderWidth: contorno,
            borderColor: COR.contorno,
            backgroundColor: COR.nota,
            padding: 6 * s,
          }}
        >
          <View
            style={{
              flex: 1,
              borderRadius: 6 * s,
              borderWidth: 2 * s,
              borderColor: COR.detalhe,
              backgroundColor: COR.notaClara,
              alignItems: 'center',
              paddingTop: 12 * s,
            }}
          >
            <View style={{ flexDirection: 'row', gap: 6 * s }}>
              {[0, 1].map((lado) => (
                <View key={lado} style={{ alignItems: 'center' }}>
                  <View
                    style={{
                      width: 13 * s,
                      height: 4 * s,
                      borderTopWidth: 2.5 * s,
                      borderColor: COR.contorno,
                      borderTopLeftRadius: 8 * s,
                      borderTopRightRadius: 8 * s,
                      marginBottom: 3 * s,
                      transform: [{ translateY: olharPraCima ? -2 * s : 0 }],
                    }}
                  />
                  <Animated.View
                    style={[
                      {
                        width: 20 * s,
                        height: 22 * s,
                        borderRadius: 11 * s,
                        borderWidth: 2.5 * s,
                        borderColor: COR.contorno,
                        backgroundColor: COR.olho,
                        alignItems: 'center',
                        justifyContent: olharPraCima ? 'flex-start' : 'center',
                        paddingTop: olharPraCima ? 2 * s : 0,
                      },
                      olhosAnimados,
                    ]}
                  >
                    <View style={{ width: 10 * s, height: 11 * s, borderRadius: 6 * s, backgroundColor: COR.contorno }}>
                      <View
                        style={{
                          width: 3.5 * s,
                          height: 3.5 * s,
                          borderRadius: 2 * s,
                          backgroundColor: COR.olho,
                          marginLeft: 5 * s,
                          marginTop: 2 * s,
                        }}
                      />
                    </View>
                  </Animated.View>
                </View>
              ))}
            </View>

            {/* sorriso em "U"; boca aberta quando comemora */}
            <View
              style={{
                width: (pose === 'comemorando' ? 24 : 22) * s,
                height: (pose === 'comemorando' ? 13 : 10) * s,
                marginTop: 5 * s,
                borderWidth: 2.5 * s,
                borderTopWidth: 0,
                borderColor: COR.contorno,
                borderBottomLeftRadius: 13 * s,
                borderBottomRightRadius: 13 * s,
                backgroundColor: pose === 'comemorando' ? COR.contorno : 'transparent',
              }}
            />
            <Text style={{ fontSize: 22 * s, fontWeight: '800', color: COR.detalhe, marginTop: 1 * s, lineHeight: 26 * s }}>$</Text>
          </View>
        </View>

        {/* pernas */}
        <View style={{ flexDirection: 'row', gap: 16 * s, marginTop: -2 * s }}>
          {[0, 1].map((lado) => (
            <View key={lado} style={{ alignItems: lado === 0 ? 'flex-end' : 'flex-start' }}>
              <View style={{ width: 9 * s, height: 13 * s, backgroundColor: COR.nota, borderWidth: contorno, borderColor: COR.contorno, borderTopWidth: 0 }} />
              <View
                style={{
                  width: 16 * s,
                  height: 8 * s,
                  borderRadius: 5 * s,
                  backgroundColor: COR.nota,
                  borderWidth: contorno,
                  borderColor: COR.contorno,
                  marginTop: -2 * s,
                }}
              />
            </View>
          ))}
        </View>
      </Animated.View>

      <Animated.View
        style={[
          { width: 56 * s, height: 7 * s, borderRadius: 4 * s, backgroundColor: COR.contorno, marginTop: 4 * s },
          sombraAnimada,
        ]}
      />
    </View>
  )
}

// 0deg = braço pendurado para baixo; o giro é a partir do ombro (topo do braço)
function rotacaoDoBraco(pose: PoseDaSobrinha, lado: 'esquerdo' | 'direito') {
  'worklet'
  const espelho = lado === 'esquerdo' ? 1 : -1
  if (pose === 'comemorando') return `${espelho * 150}deg`
  if (pose === 'pensando' && lado === 'direito') return '155deg' // cruza para o rosto
  return `${espelho * 35}deg` // mãos na cintura
}

function estiloBraco(s: number, contorno: number, lado: 'esquerdo' | 'direito') {
  return {
    position: 'absolute' as const,
    top: 44 * s,
    [lado === 'esquerdo' ? 'left' : 'right']: -4 * s,
    width: 11 * s,
    height: 30 * s,
    borderRadius: 6 * s,
    backgroundColor: COR.nota,
    borderWidth: contorno,
    borderColor: COR.contorno,
    alignItems: 'center' as const,
    justifyContent: 'flex-end' as const,
    transformOrigin: 'top',
    zIndex: -1,
  }
}

function estiloMao(s: number, contorno: number) {
  return {
    width: 14 * s,
    height: 14 * s,
    borderRadius: 7 * s,
    backgroundColor: COR.nota,
    borderWidth: contorno,
    borderColor: COR.contorno,
    marginBottom: -8 * s,
  }
}

function estiloBolha(s: number, diametro: number) {
  return {
    width: diametro * s,
    height: diametro * s,
    borderRadius: diametro * s,
    borderWidth: 2 * s,
    borderColor: COR.contorno,
    backgroundColor: COR.olho,
  }
}
