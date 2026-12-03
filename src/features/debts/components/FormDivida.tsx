import { useState } from 'react'
import { Text, View } from 'react-native'
import { Button } from '../../../components/Button'
import { CampoMonetario } from '../../../components/CampoMonetario'
import { ChipsDeOpcao } from '../../../components/ChipsDeOpcao'
import { Input } from '../../../components/Input'
import { SeletorData } from '../../../components/SeletorData'
import { SeletorModal } from '../../../components/SeletorModal'
import { INSTITUICOES } from '../../../constants/instituicoes'
import { paraDataISO } from '../../../utils/data'
import { TIPOS_DIVIDA, dividaSchema, type DividaInput, type TipoDivida } from '../types'

type FormDividaProps = {
  onSalvar: (input: DividaInput) => Promise<void>
  onCancelar: () => void
}

export function FormDivida({ onSalvar, onCancelar }: FormDividaProps) {
  const [tipo, setTipo] = useState<TipoDivida>('emprestimo')
  const [nome, setNome] = useState('')
  const [instituicao, setInstituicao] = useState<string | undefined>()
  const [valorParcela, setValorParcela] = useState('')
  const [totalParcelas, setTotalParcelas] = useState('')
  const [parcelasPagas, setParcelasPagas] = useState('0')
  const [primeiraParcela, setPrimeiraParcela] = useState(() => new Date())
  const [juros, setJuros] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  async function salvar() {
    const resultado = dividaSchema.safeParse({
      nome,
      tipo,
      instituicao,
      valor_parcela: valorParcela,
      total_parcelas: totalParcelas,
      parcelas_pagas: parcelasPagas,
      primeira_parcela: paraDataISO(primeiraParcela),
      taxa_juros_mensal: juros,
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
      console.error('[FormDivida] falha ao salvar dívida:', err)
      setErro('Não foi possível salvar a dívida.')
      setIsSaving(false)
    }
  }

  return (
    <View className="gap-16">
      <ChipsDeOpcao label="Tipo" opcoes={TIPOS_DIVIDA} valor={tipo} onChange={setTipo} />
      <Input label="Nome" placeholder="Ex.: empréstimo da reforma" value={nome} onChangeText={setNome} />
      <SeletorModal label="Banco" opcoes={INSTITUICOES} valor={instituicao} onChange={setInstituicao} placeholder="Escolha o banco" />
      <CampoMonetario label="Valor de cada parcela" value={valorParcela} onChangeValue={setValorParcela} />
      <View className="flex-row gap-12">
        <View className="flex-1">
          <Input label="Total de parcelas" keyboardType="number-pad" value={totalParcelas} onChangeText={setTotalParcelas} />
        </View>
        <View className="flex-1">
          <Input label="Já pagas" keyboardType="number-pad" value={parcelasPagas} onChangeText={setParcelasPagas} />
        </View>
      </View>
      <SeletorData label="Vencimento da 1ª parcela" valor={primeiraParcela} onChange={setPrimeiraParcela} />
      <Input
        label="Juros ao mês, em % (opcional)"
        placeholder="Está no contrato, ex.: 1,99"
        keyboardType="decimal-pad"
        value={juros}
        onChangeText={setJuros}
      />
      {erro ? <Text className="text-error dark:text-error-dark">{erro}</Text> : null}
      <Button label="Salvar dívida" onPress={salvar} loading={isSaving} />
      <Button label="Cancelar" variant="secondary" onPress={onCancelar} />
    </View>
  )
}
