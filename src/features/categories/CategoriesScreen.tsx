import { useState } from 'react'
import { Alert, FlatList, Pressable, Text, View } from 'react-native'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { Icone } from '../../components/Icone'
import { IconeRedondo } from '../../components/IconeRedondo'
import { Input } from '../../components/Input'
import { SegmentedToggle } from '../../components/SegmentedToggle'
import { iconeDaCategoria } from '../../constants/iconesCategorias'
import { categoriaSchema, type Categoria } from './types'
import { useCategories } from './useCategories'

const TIPOS = [
  { value: 'despesa' as const, label: 'Despesas' },
  { value: 'receita' as const, label: 'Receitas' },
]

export function CategoriesScreen() {
  const { categorias, isLoading, error, adicionar, remover } = useCategories()
  const [tipo, setTipo] = useState<'receita' | 'despesa'>('despesa')
  const [nome, setNome] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const doTipo = categorias.filter((categoria) => categoria.tipo === tipo)

  async function handleAdicionar() {
    const resultado = categoriaSchema.safeParse({ nome, tipo })
    if (!resultado.success) {
      setFormError(resultado.error.issues[0].message)
      return
    }

    setFormError(null)
    setIsSaving(true)
    try {
      await adicionar(resultado.data)
      setNome('')
    } catch (err) {
      console.error('[CategoriesScreen] falha ao adicionar categoria:', err)
      setFormError('Não foi possível salvar a categoria.')
    } finally {
      setIsSaving(false)
    }
  }

  function pedirExclusao(categoria: Categoria) {
    Alert.alert(
      'Excluir categoria',
      `As transações em "${categoria.nome}" continuam no app, mas ficam sem categoria. Quer excluir?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => remover(categoria.id) },
      ]
    )
  }

  return (
    <FlatList
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-8 px-16 pt-16 pb-48"
      data={doTipo}
      keyExtractor={(item) => item.id}
      refreshing={isLoading}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View className="gap-16 pb-8">
          <SegmentedToggle opcoes={TIPOS} valor={tipo} onChange={setTipo} />
          <Card className="gap-12">
            <Input
              label={tipo === 'despesa' ? 'Nova categoria de despesa' : 'Nova categoria de receita'}
              placeholder="Ex.: Feira, Uber Eats, Bico"
              value={nome}
              onChangeText={setNome}
              error={formError ?? undefined}
            />
            <Button label="Adicionar" onPress={handleAdicionar} loading={isSaving} />
          </Card>
          {error ? <Text className="text-error">{error}</Text> : null}
        </View>
      }
      renderItem={({ item }) => (
        <Card className="flex-row items-center gap-12 py-12">
          <IconeRedondo nome={iconeDaCategoria(item.nome)} tom={item.tipo === 'receita' ? 'success' : 'primary'} />
          <Text className="flex-1 text-text-primary dark:text-text-primary-dark">{item.nome}</Text>
          <Pressable
            onPress={() => pedirExclusao(item)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Excluir ${item.nome}`}
            className="active:opacity-60"
          >
            <Icone nome="trash-outline" tamanho={18} className="text-text-secondary dark:text-text-secondary-dark" />
          </Pressable>
        </Card>
      )}
    />
  )
}
