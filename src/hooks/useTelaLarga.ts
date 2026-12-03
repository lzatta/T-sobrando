import { useWindowDimensions } from 'react-native'

// a partir dessa largura (PC, tablet deitado) o app usa menu lateral fixo
const LARGURA_MINIMA = 900

export const LARGURA_MAXIMA_DO_CONTEUDO = 1120
// telas de preencher (nova transação, nova meta) não precisam esticar tanto
export const LARGURA_MAXIMA_DE_TELA_DE_CADASTRO = 680
export const LARGURA_MAXIMA_DO_FORMULARIO = 480

export function useTelaLarga() {
  const { width } = useWindowDimensions()
  return width >= LARGURA_MINIMA
}
