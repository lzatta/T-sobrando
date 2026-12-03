import { zodResolver } from '@hookform/resolvers/zod'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { signIn } from './authService'
import { loginSchema, type LoginInput } from './types'

export function useLogin() {
  const router = useRouter()
  const [authError, setAuthError] = useState<string | null>(null)
  const { email } = useLocalSearchParams<{ email?: string }>()
  const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: email ?? '', password: '' } })

  async function onSubmit(data: LoginInput) {
    setAuthError(null)
    try {
      await signIn(data)
      // '/' (não '/(app)') de propósito: deixa o useEntryRoute decidir entre
      // onboarding/triagem/app com base no estado real do usuário, em vez de
      // pular direto pro app e ignorar quem ainda não completou esses passos
      router.replace('/')
    } catch (error) {
      console.error('[useLogin] falha ao entrar:', error)
      setAuthError(error instanceof Error ? error.message : 'Não foi possível entrar')
    }
  }

  return { form, authError, submit: form.handleSubmit(onSubmit) }
}
