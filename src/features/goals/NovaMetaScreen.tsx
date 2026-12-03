import { ScrollView, Text } from 'react-native'
import { Button } from '../../components/Button'
import { CampoMonetario } from '../../components/CampoMonetario'
import { Card } from '../../components/Card'
import { ChipsDeOpcao } from '../../components/ChipsDeOpcao'
import type { NomeIcone } from '../../components/Icone'
import { Input } from '../../components/Input'
import { SeletorData } from '../../components/SeletorData'
import { CATEGORIAS_META } from './types'
import { useNovaMeta } from './useNovaMeta'

const ICONES: Record<string, NomeIcone> = {
  viagem: 'airplane-outline',
  casa: 'home-outline',
  carro: 'car-outline',
  educacao: 'school-outline',
  reserva_emergencia: 'shield-checkmark-outline',
  outro: 'flag-outline',
}

const OPCOES_CATEGORIA = CATEGORIAS_META.map((categoria) => ({ ...categoria, icone: ICONES[categoria.value] }))

export function NovaMetaScreen() {
  const {
    nome,
    setNome,
    categoria,
    alterarCategoria,
    categoriaOutro,
    setCategoriaOutro,
    valorAlvo,
    setValorAlvo,
    prazo,
    setPrazo,
    formError,
    isSaving,
    salvar,
  } = useNovaMeta()

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-16 px-16 pt-16 pb-48"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Card>
        <CampoMonetario label="Quanto você quer juntar?" value={valorAlvo} onChangeValue={setValorAlvo} destaque />
      </Card>

      <Card className="gap-16">
        <ChipsDeOpcao label="Para quê?" opcoes={OPCOES_CATEGORIA} valor={categoria ?? ''} onChange={alterarCategoria} />
        {categoria === 'outro' ? <Input label="Qual?" value={categoriaOutro} onChangeText={setCategoriaOutro} /> : null}
        <Input label="Nome da meta" placeholder="Ex.: viagem para a praia" value={nome} onChangeText={setNome} />
        <SeletorData label="Até quando?" valor={prazo} onChange={setPrazo} minimumDate={new Date()} />
      </Card>

      {formError ? <Text className="text-center text-error dark:text-error-dark">{formError}</Text> : null}

      <Button label="Criar meta" onPress={salvar} loading={isSaving} />
    </ScrollView>
  )
}
