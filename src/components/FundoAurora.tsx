import { View } from 'react-native'
import { useTemaEscuro } from '../hooks/useTemaEscuro'
import { fundoDegrade } from '../utils/degrade'

// suave: um brilho azul que some aos poucos, sem faixa forte de cor
const AURORA_ESCURA = 'linear-gradient(180deg, rgba(10, 108, 176, 0.38) 0%, rgba(12, 150, 223, 0.10) 50%, rgba(6, 12, 24, 0) 100%)'
const AURORA_CLARA = 'linear-gradient(180deg, rgba(10, 108, 176, 0.22) 0%, rgba(12, 192, 223, 0.08) 45%, rgba(238, 243, 249, 0) 100%)'

// degradê do topo que se dissolve no fundo: liga o cabeçalho ao resto da tela
export function FundoAurora({ altura = 460 }: { altura?: number }) {
  const escuro = useTemaEscuro()
  return (
    <View
      pointerEvents="none"
      className="absolute left-0 right-0 top-0"
      style={[{ height: altura }, fundoDegrade(escuro ? AURORA_ESCURA : AURORA_CLARA)]}
    />
  )
}
