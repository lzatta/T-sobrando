import { useState } from 'react'
import { Alert, FlatList, Pressable, Text, View } from 'react-native'
import { Button } from '../../components/Button'
import { CampoMonetario } from '../../components/CampoMonetario'
import { Card } from '../../components/Card'
import { ChipsDeOpcao } from '../../components/ChipsDeOpcao'
import { Icone, type NomeIcone } from '../../components/Icone'
import { IconeRedondo } from '../../components/IconeRedondo'
import { Input } from '../../components/Input'
import { DEGRADE_DA_MARCA, fundoDegrade } from '../../utils/degrade'
import { formatarMoeda } from '../../utils/moeda'
import { TIPOS_ASSET, assetSchema, type Asset } from './types'
import { useAssets } from './useAssets'

const ICONES_BEM: Record<Asset['tipo'], NomeIcone> = {
  imovel: 'home-outline',
  veiculo: 'car-outline',
  investimento: 'trending-up-outline',
  outro: 'cube-outline',
}

const OPCOES_TIPO = TIPOS_ASSET.map((tipo) => ({ ...tipo, icone: ICONES_BEM[tipo.value] }))

export function AssetsScreen() {
  const { assets, saldo, dividas, isLoading, error, adicionar, remover } = useAssets()
  const [mostrarForm, setMostrarForm] = useState(false)
  const [nome, setNome] = useState('')
  const [tipo, setTipo] = useState<Asset['tipo']>('investimento')
  const [valorEstimado, setValorEstimado] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const totalDeBens = assets.reduce((soma, item) => soma + item.valor_estimado, 0)

  async function handleAdicionar() {
    const resultado = assetSchema.safeParse({ nome, tipo, valor_estimado: valorEstimado })
    if (!resultado.success) {
      setFormError(resultado.error.issues[0].message)
      return
    }

    setFormError(null)
    setIsSaving(true)
    try {
      await adicionar(resultado.data)
      setNome('')
      setValorEstimado('')
      setMostrarForm(false)
    } catch (err) {
      console.error('[AssetsScreen] falha ao adicionar patrimônio:', err)
      setFormError('Não foi possível salvar.')
    } finally {
      setIsSaving(false)
    }
  }

  function pedirExclusao(asset: Asset) {
    Alert.alert('Excluir bem', `Quer tirar "${asset.nome}" do seu patrimônio?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => remover(asset.id) },
    ])
  }

  return (
    <FlatList
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-12 px-16 pt-16 pb-48"
      data={assets}
      keyExtractor={(item) => item.id}
      refreshing={isLoading}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View className="gap-16 pb-8">
          <View
            className="gap-16 rounded-lg bg-primary p-24"
            style={[{ borderCurve: 'continuous' }, fundoDegrade(DEGRADE_DA_MARCA)]}
          >
            <View className="gap-4">
              <Text className="text-surface/80">Seu patrimônio hoje</Text>
              <Text className="text-4xl font-bold text-surface" adjustsFontSizeToFit numberOfLines={1}>
                {formatarMoeda(totalDeBens + saldo - dividas)}
              </Text>
            </View>
            <View className="flex-row gap-12">
              <View className="flex-1 rounded bg-surface/15 p-12">
                <Text className="text-xs text-surface/80">Bens</Text>
                <Text className="font-semibold text-surface" adjustsFontSizeToFit numberOfLines={1}>
                  {formatarMoeda(totalDeBens)}
                </Text>
              </View>
              <View className="flex-1 rounded bg-surface/15 p-12">
                <Text className="text-xs text-surface/80">Saldo</Text>
                <Text className="font-semibold text-surface" adjustsFontSizeToFit numberOfLines={1}>
                  {formatarMoeda(saldo)}
                </Text>
              </View>
            </View>
            {dividas > 0 ? (
              <Text className="text-sm text-surface">Já descontadas {formatarMoeda(dividas)} de dívidas.</Text>
            ) : null}
            <Text className="text-xs text-surface/90">Compras no cartão só saem do saldo quando você paga a fatura.</Text>
          </View>

          {mostrarForm ? (
            <Card className="gap-16">
              <Text className="font-bold text-text-primary dark:text-text-primary-dark">Novo bem</Text>
              <ChipsDeOpcao label="Tipo" opcoes={OPCOES_TIPO} valor={tipo} onChange={setTipo} />
              <Input label="Nome" placeholder="Ex.: apartamento, Gol 2015, Tesouro Selic" value={nome} onChangeText={setNome} />
              <CampoMonetario label="Quanto vale hoje" value={valorEstimado} onChangeValue={setValorEstimado} />
              {formError ? <Text className="text-error dark:text-error-dark">{formError}</Text> : null}
              <Button label="Adicionar" onPress={handleAdicionar} loading={isSaving} />
              <Button label="Cancelar" variant="secondary" onPress={() => setMostrarForm(false)} />
            </Card>
          ) : (
            <Button label="Adicionar bem" variant="secondary" onPress={() => setMostrarForm(true)} />
          )}

          {error ? <Text className="text-error">{error}</Text> : null}
          {assets.length > 0 ? (
            <Text className="pt-8 text-lg font-bold text-text-primary dark:text-text-primary-dark">Seus bens</Text>
          ) : null}
        </View>
      }
      renderItem={({ item }) => (
        <Card className="flex-row items-center gap-12">
          <IconeRedondo nome={ICONES_BEM[item.tipo]} />
          <View className="flex-1 gap-4">
            <Text className="font-semibold text-text-primary dark:text-text-primary-dark">{item.nome}</Text>
            <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">
              {TIPOS_ASSET.find((opcao) => opcao.value === item.tipo)?.label}
            </Text>
          </View>
          <Text className="font-bold text-text-primary dark:text-text-primary-dark">{formatarMoeda(item.valor_estimado)}</Text>
          <Pressable
            onPress={() => pedirExclusao(item)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Excluir bem"
            className="active:opacity-60"
          >
            <Icone nome="trash-outline" tamanho={18} className="text-text-secondary dark:text-text-secondary-dark" />
          </Pressable>
        </Card>
      )}
    />
  )
}
