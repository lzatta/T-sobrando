import { Image, Text, View } from 'react-native'
import { Button } from '../../components/Button'
import { useOnboarding } from './useOnboarding'

export function OnboardingScreen() {
  const { step, stepIndex, totalSteps, isFirstStep, isLastStep, isFinishing, avancar, voltar } = useOnboarding()

  return (
    <View className="flex-1 justify-center gap-32 bg-background px-24 dark:bg-background-dark">
      <View className="items-center gap-24">
        <Image source={require('../../../assets/sobrinha.png')} style={{ width: 132, height: 180 }} resizeMode="contain" />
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
