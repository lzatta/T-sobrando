import { useWindowDimensions } from 'react-native'

// a partir dessa largura (PC, tablet deitado) o app usa menu lateral fixo
const LARGURA_MINIMA = 900

export const LARGURA_MAXIMA_DO_CONTEUDO = 760
export const LARGURA_MAXIMA_DO_FORMULARIO = 480

export function useTelaLarga() {
  const { width } = useWindowDimensions()
  return width >= LARGURA_MINIMA
}
