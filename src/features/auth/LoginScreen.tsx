import { Controller } from 'react-hook-form'
import { ScrollView, Text, View } from 'react-native'
import { Button } from '../../components/Button'
import { LinkDeTexto } from '../../components/LinkDeTexto'
import { Card } from '../../components/Card'
import { MarcaTaSobrando } from '../../components/MarcaTaSobrando'
import { Input } from '../../components/Input'
import { useLogin } from './useLogin'

export function LoginScreen() {
  const { form, authError, submit } = useLogin()
  const { control, formState } = form

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="grow justify-center gap-24 px-16 py-48"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <MarcaTaSobrando subtitulo="Menos aperto no fim do mês, um hábito de cada vez." />
      <Card className="gap-16">
        <Text className="text-xl font-bold text-text-primary dark:text-text-primary-dark">Entrar</Text>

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

        {authError ? <Text className="text-error">{authError}</Text> : null}

        <Button label="Entrar" onPress={() => submit()} loading={formState.isSubmitting} />

        <LinkDeTexto href="/(auth)/recuperar-senha" centralizado>Esqueci minha senha</LinkDeTexto>
      </Card>
      <View className="flex-row justify-center gap-4">
        <Text className="text-text-secondary dark:text-text-secondary-dark">Ainda não tem conta?</Text>
        <LinkDeTexto href="/(auth)/cadastro">Criar conta</LinkDeTexto>
      </View>
    </ScrollView>
  )
}
