import { Text, View } from 'react-native'
import { Button } from '../../components/Button'
import { Sobrinha, type PoseDaSobrinha } from '../../components/Sobrinha'
import { useOnboarding } from './useOnboarding'

// cada passo com uma pose: chega acenando, explica tranquila e comemora no fim
const POSES: PoseDaSobrinha[] = ['acenando', 'tranquila', 'comemorando']

export function OnboardingScreen() {
  const { step, stepIndex, totalSteps, isFirstStep, isLastStep, isFinishing, avancar, voltar } = useOnboarding()

  return (
    <View className="flex-1 justify-center gap-32 bg-background px-24 dark:bg-background-dark">
      <View className="items-center gap-24">
        <Sobrinha pose={POSES[Math.min(stepIndex, POSES.length - 1)]} tamanho={190} />
        <View className="flex-row gap-8">
          {Array.from({ length: totalSteps }, (_, indice) => (
            <View
              key={indice}
              className={`h-8 rounded-full ${
                indice === stepIndex ? 'w-[24px] bg-primary dark:bg-primary-dark' : 'w-8 bg-border dark:bg-border-dark'
              }`}
            />
          ))}
        </View>
      </View>

      <View className="gap-12">
        <Text className="text-center text-3xl font-bold text-text-primary dark:text-text-primary-dark">{step.titulo}</Text>
        <Text className="text-center text-base text-text-secondary dark:text-text-secondary-dark">{step.descricao}</Text>
      </View>

      <View className="gap-12">
        <Button label={isLastStep ? 'Começar' : 'Próximo'} onPress={avancar} loading={isFinishing} />
        {!isFirstStep ? <Button label="Voltar" variant="secondary" onPress={voltar} /> : null}
      </View>
    </View>
  )
}
