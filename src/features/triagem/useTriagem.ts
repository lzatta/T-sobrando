import { useRouter } from 'expo-router'
import { useState } from 'react'
import { calcularPerfil } from '../habitos/habitosService'
import { useSession } from '../../stores/AuthContext'
import { saveTriagemRespostas } from './triagemService'
import { CAMPO_OUTRO, PERGUNTAS, type TriagemRespostas } from './types'

type RespostasParciais = Partial<TriagemRespostas>

export function useTriagem() {
  const router = useRouter()
  const { session } = useSession()
  const [stepIndex, setStepIndex] = useState(0)
  const [respostas, setRespostas] = useState<RespostasParciais>({})
  const [isFinishing, setIsFinishing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const pergunta = PERGUNTAS[stepIndex]
  const isFirstStep = stepIndex === 0
  const isLastStep = stepIndex === PERGUNTAS.length - 1
  const podeAvancar =
    pergunta.tipo === 'texto'
      ? true
      : pergunta.multipla
        ? ((respostas[pergunta.id] as string[] | undefined)?.length ?? 0) > 0
        : Boolean(respostas[pergunta.id])

  function voltar() {
    if (isFirstStep) return
    setStepIndex((atual) => atual - 1)
  }

  function selecionarOpcao(value: string) {
    if (pergunta.tipo !== 'escolha') return

    if (pergunta.multipla) {
      setRespostas((atual) => {
        const atuais = (atual[pergunta.id] as string[] | undefined) ?? []
        const novos = atuais.includes(value) ? atuais.filter((item) => item !== value) : [...atuais, value]
        return { ...atual, [pergunta.id]: novos }
      })
      return
    }

    setRespostas((atual) => ({ ...atual, [pergunta.id]: value }))
  }

  function atualizarTexto(value: string) {
    setRespostas((atual) => ({ ...atual, [pergunta.id]: value }))
  }

  const campoOutro = pergunta.id in CAMPO_OUTRO ? CAMPO_OUTRO[pergunta.id as keyof typeof CAMPO_OUTRO] : null
  const mostrarCampoOutro =
    campoOutro !== null && ((respostas[pergunta.id] as string[] | undefined)?.includes('outro') ?? false)
  const textoOutro = campoOutro ? (respostas[campoOutro] ?? '') : ''

  function atualizarOutro(value: string) {
    if (!campoOutro) return
    setRespostas((atual) => ({ ...atual, [campoOutro]: value }))
  }

  async function avancar() {
    if (!podeAvancar) return

    if (!isLastStep) {
      setStepIndex((atual) => atual + 1)
      return
    }

    if (!session) return

    setError(null)
    setIsFinishing(true)
    try {
      await saveTriagemRespostas(session.user.id, respostas as TriagemRespostas)
      // dispara em segundo plano — não bloqueia a entrada no app; se falhar,
      // a tela Hábitos oferece o botão "Calcular meu perfil" como retry manual
      calcularPerfil().catch((err) => console.error('[useTriagem] falha ao calcular perfil:', err))
      // vai direto pra Hábitos (não Dashboard): é onde o perfil recém-calculado
      // aparece, fechando o ciclo da triagem no mesmo momento
      router.replace({ pathname: '/(app)/(tabs)/habitos', params: { triagemConcluida: '1' } })
    } catch (err) {
      console.error('[useTriagem] falha ao salvar triagem:', err)
      setError('Não foi possível salvar suas respostas. Tente novamente.')
      setIsFinishing(false)
    }
  }

  return {
    passoAtual: stepIndex + 1,
    totalPassos: PERGUNTAS.length,
    pergunta,
    isFirstStep,
    isLastStep,
    podeAvancar,
    respostas,
    isFinishing,
    error,
    selecionarOpcao,
    atualizarTexto,
    mostrarCampoOutro,
    textoOutro,
    atualizarOutro,
    avancar,
    voltar,
  }
}
