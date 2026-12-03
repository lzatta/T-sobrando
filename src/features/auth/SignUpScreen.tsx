import { Controller } from 'react-hook-form'
import { ScrollView, Text } from 'react-native'
import { Button } from '../../components/Button'
import { LinkDeTexto } from '../../components/LinkDeTexto'
import { Card } from '../../components/Card'
import { MarcaTaSobrando } from '../../components/MarcaTaSobrando'
import { Input } from '../../components/Input'
import { useSignUp } from './useSignUp'

export function SignUpScreen() {
  const { form, authError, submit } = useSignUp()
  const { control, formState } = form

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="grow justify-center gap-24 px-16 py-48"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <MarcaTaSobrando subtitulo="Leva menos de um minuto." />
      <Card className="gap-16">
        <Text className="text-xl font-bold text-text-primary dark:text-text-primary-dark">Criar conta</Text>

        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <Input
              label="E-mail"
              autoCapitalize="none"
              keyboardType="email-address"
              value={field.value}
              onChangeText={field.onChange}
              error={formState.errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <Input
              label="Senha"
              secureTextEntry
              value={field.value}
              onChangeText={field.onChange}
              error={formState.errors.password?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field }) => (
            <Input
              label="Confirmar senha"
              secureTextEntry
              value={field.value}
              onChangeText={field.onChange}
              error={formState.errors.confirmPassword?.message}
            />
          )}
        />

        {authError ? <Text className="text-error">{authError}</Text> : null}

        <Button label="Criar conta" onPress={() => submit()} loading={formState.isSubmitting} />
      </Card>
      <LinkDeTexto href="/(auth)/login" centralizado>Já tenho conta</LinkDeTexto>
    </ScrollView>
  )
}
