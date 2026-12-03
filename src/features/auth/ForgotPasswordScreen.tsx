import { Controller } from 'react-hook-form'
import { ScrollView, Text } from 'react-native'
import { Button } from '../../components/Button'
import { LinkDeTexto } from '../../components/LinkDeTexto'
import { Card } from '../../components/Card'
import { IconeRedondo } from '../../components/IconeRedondo'
import { Input } from '../../components/Input'
import { MarcaTaSobrando } from '../../components/MarcaTaSobrando'
import { useForgotPassword } from './useForgotPassword'

export function ForgotPasswordScreen() {
  const { form, authError, emailSent, submit } = useForgotPassword()
  const { control, formState } = form

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="grow justify-center gap-24 px-16 py-48"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <MarcaTaSobrando />

      {emailSent ? (
        <Card className="items-center gap-12">
          <IconeRedondo nome="mail-open-outline" tamanho="lg" />
          <Text className="text-xl font-bold text-text-primary dark:text-text-primary-dark">Verifique seu e-mail</Text>
          <Text className="text-center text-text-secondary dark:text-text-secondary-dark">
            Enviamos um link para você criar uma senha nova.
          </Text>
        </Card>
      ) : (
        <Card className="gap-16">
          <Text className="text-xl font-bold text-text-primary dark:text-text-primary-dark">Recuperar senha</Text>
          <Text className="text-text-secondary dark:text-text-secondary-dark">
            Digite o e-mail da sua conta e enviamos um link para criar uma senha nova.
          </Text>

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

          {authError ? <Text className="text-error dark:text-error-dark">{authError}</Text> : null}

          <Button label="Enviar link" onPress={() => submit()} loading={formState.isSubmitting} />
        </Card>
      )}

      <LinkDeTexto href="/(auth)/login" centralizado>Voltar para o login</LinkDeTexto>
    </ScrollView>
  )
}
