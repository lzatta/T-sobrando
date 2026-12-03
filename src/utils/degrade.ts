import { Platform, type ViewStyle } from 'react-native'

export const DEGRADE_DA_MARCA = 'linear-gradient(135deg, #0A6CB0 0%, #0CC0DF 100%)'
export const DEGRADE_DO_JOGO = 'linear-gradient(135deg, #7C5CFA 0%, #0CC0DF 100%)'

// no celular o React Native lê experimental_backgroundImage; no navegador, backgroundImage
export function fundoDegrade(degrade: string): ViewStyle {
  return Platform.OS === 'web'
    ? ({ backgroundImage: degrade } as ViewStyle)
    : { experimental_backgroundImage: degrade }
}
