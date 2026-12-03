import { useState } from 'react'
import { Text, View } from 'react-native'
import { Button } from '../../../components/Button'
import { Input } from '../../../components/Input'
import { SeletorModal } from '../../../components/SeletorModal'
import { INSTITUICOES } from '../../../constants/instituicoes'
import { cartaoSchema, type CartaoInput } from '../types'

type FormCartaoProps = {
  onSalvar: (input: CartaoInput) => Promise<void>
  onCancelar: () => void
}

export function FormCartao({ onSalvar, onCancelar }: FormCartaoProps) {
  const [nome, setNome] = useState('')
  const [instituicao, setInstituicao] = useState<string | undefined>()
  const [diaFechamento, setDiaFechamento] = useState('')
  const [diaVencimento, setDiaVencimento] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  async function salvar() {
    const resultado = cartaoSchema.safeParse({
      nome,
      instituicao,
      dia_fechamento: diaFechamento,
      dia_vencimento: diaVencimento,
    })
    if (!resultado.success) {
      setErro(resultado.error.issues[0].message)
      return
    }
    setErro(null)
    setIsSaving(true)
    try {
      await onSalvar(resultado.data)
    } catch (err) {
      console.error('[FormCartao] falha ao salvar cartão:', err)
      setErro('Não foi possível salvar o cartão.')
      setIsSaving(false)
    }
  }

  return (
    <View className="gap-12">
      <Input label="Nome do cartão" placeholder="Ex.: Nubank roxinho" value={nome} onChangeText={setNome} />
      <SeletorModal
        label="Banco"
        opcoes={INSTITUICOES}
        valor={instituicao}
        onChange={setInstituicao}
        placeholder="Selecione o banco"
      />
      <View className="flex-row gap-12">
        <View className="flex-1">
          <Input label="Dia que fecha" keyboardType="number-pad" value={diaFechamento} onChangeText={setDiaFechamento} />
        </View>
        <View className="flex-1">
          <Input label="Dia que vence" keyboardType="number-pad" value={diaVencimento} onChangeText={setDiaVencimento} />
        </View>
      </View>
      {erro ? <Text className="text-error">{erro}</Text> : null}
      <Button label="Salvar cartão" onPress={salvar} loading={isSaving} />
      <Button label="Cancelar" variant="secondary" onPress={onCancelar} />
    </View>
  )
}
