import { useEffect, useState } from 'react'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { Button } from '../../../components/Button'
import { ChipsDeOpcao } from '../../../components/ChipsDeOpcao'
import { SeletorData } from '../../../components/SeletorData'
import { SeletorModal } from '../../../components/SeletorModal'
import { iconeDaCategoria } from '../../../constants/iconesCategorias'
import { paraDataISO } from '../../../utils/data'
import type { Categoria } from '../../categories/types'
import { FILTROS_PADRAO, OPCOES_PERIODO, type FiltrosTransacao } from '../filtrarTransacoes'

const OPCOES_TIPO = [
  { value: 'todos' as const, label: 'Todos', icone: 'swap-vertical-outline' as const },
  { value: 'receita' as const, label: 'Receitas', icone: 'arrow-down-circle-outline' as const },
  { value: 'despesa' as const, label: 'Despesas', icone: 'arrow-up-circle-outline' as const },
]

const TODAS_AS_CATEGORIAS = '__todas__'

function dataDeISO(dataISO: string | null, padrao: Date) {
  if (!dataISO) return padrao
  const [ano, mes, dia] = dataISO.split('-').map(Number)
  return new Date(ano, mes - 1, dia)
}

type FolhaDeFiltrosProps = {
  aberta: boolean
  filtros: FiltrosTransacao
  categorias: Categoria[]
  onAplicar: (filtros: FiltrosTransacao) => void
  onFechar: () => void
}

// os filtros só valem ao tocar em "Ver resultados", como no Miro ("Filtrar")
export function FolhaDeFiltros({ aberta, filtros, categorias, onAplicar, onFechar }: FolhaDeFiltrosProps) {
  const [rascunho, setRascunho] = useState(filtros)

  useEffect(() => {
    if (aberta) setRascunho(filtros)
  }, [aberta, filtros])

  const hoje = new Date()
  const categoriasDoTipo = categorias.filter((categoria) => rascunho.tipo === 'todos' || categoria.tipo === rascunho.tipo)
  const opcoesCategoria = [
    { value: TODAS_AS_CATEGORIAS, label: 'Todas as categorias', icone: 'apps-outline' as const },
    ...categoriasDoTipo.map((categoria) => ({ value: categoria.id, label: categoria.nome, icone: iconeDaCategoria(categoria.nome) })),
  ]

  function mudar(parcial: Partial<FiltrosTransacao>) {
    setRascunho((atual) => ({ ...atual, ...parcial }))
  }

  return (
    <Modal visible={aberta} transparent animationType="slide" onRequestClose={onFechar}>
      <Pressable className="flex-1 justify-end bg-black/50" onPress={onFechar}>
        <Pressable className="max-h-[85%] rounded-t-lg bg-surface pb-48 dark:bg-surface-dark">
          <View className="items-center py-12">
            <View className="h-4 w-[40px] rounded-full bg-border dark:bg-border-dark" />
          </View>
          <ScrollView contentContainerClassName="gap-24 px-24" keyboardShouldPersistTaps="handled">
            <Text className="text-xl font-bold text-text-primary dark:text-text-primary-dark">Filtros</Text>

            <ChipsDeOpcao
              label="Período"
              opcoes={OPCOES_PERIODO}
              valor={rascunho.periodo}
              onChange={(periodo) =>
                mudar(
                  periodo === 'personalizado'
                    ? {
                        periodo,
                        inicio: rascunho.inicio ?? paraDataISO(new Date(hoje.getFullYear(), hoje.getMonth(), 1)),
                        fim: rascunho.fim ?? paraDataISO(hoje),
                      }
                    : { periodo }
                )
              }
            />

            {rascunho.periodo === 'personalizado' ? (
              <View className="flex-row gap-12">
                <View className="flex-1">
                  <SeletorData
                    label="De"
                    valor={dataDeISO(rascunho.inicio, hoje)}
                    onChange={(data) => mudar({ inicio: paraDataISO(data) })}
                    maximumDate={dataDeISO(rascunho.fim, hoje)}
                  />
                </View>
                <View className="flex-1">
                  <SeletorData
                    label="Até"
                    valor={dataDeISO(rascunho.fim, hoje)}
                    onChange={(data) => mudar({ fim: paraDataISO(data) })}
                    minimumDate={dataDeISO(rascunho.inicio, hoje)}
                  />
                </View>
              </View>
            ) : null}

            <ChipsDeOpcao
              label="Tipo"
              opcoes={OPCOES_TIPO}
              valor={rascunho.tipo}
              onChange={(tipo) => mudar({ tipo, categoriaId: null })}
            />

            <SeletorModal
              label="Categoria"
              opcoes={opcoesCategoria}
              valor={rascunho.categoriaId ?? TODAS_AS_CATEGORIAS}
              onChange={(valor) => mudar({ categoriaId: valor === TODAS_AS_CATEGORIAS ? null : valor })}
            />

            <View className="gap-12">
              <Button
                label="Ver resultados"
                onPress={() => {
                  onAplicar(rascunho)
                  onFechar()
                }}
              />
              <Button label="Limpar filtros" variant="secondary" onPress={() => setRascunho(FILTROS_PADRAO)} />
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  )
}
