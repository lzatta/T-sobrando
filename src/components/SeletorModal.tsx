import { useState } from 'react'
import { FlatList, Modal, Pressable, Text, TextInput, View } from 'react-native'
import { Icone, type NomeIcone } from './Icone'

type Opcao = { value: string; label: string; icone?: NomeIcone }

type SeletorModalProps = {
  label: string
  opcoes: readonly Opcao[]
  valor?: string
  onChange: (value: string) => void
  placeholder?: string
}

// listas longas (categorias, bancos) ganham busca
const MINIMO_PARA_BUSCA = 8

function semAcento(texto: string) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

export function SeletorModal({ label, opcoes, valor, onChange, placeholder = 'Selecionar' }: SeletorModalProps) {
  const [aberto, setAberto] = useState(false)
  const [busca, setBusca] = useState('')
  const selecionada = opcoes.find((opcao) => opcao.value === valor)
  const filtradas = busca ? opcoes.filter((opcao) => semAcento(opcao.label).includes(semAcento(busca))) : opcoes

  function fechar() {
    setAberto(false)
    setBusca('')
  }

  return (
    <View className="gap-8">
      <Text className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark">{label}</Text>

      <Pressable
        onPress={() => setAberto(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selecionada?.label ?? placeholder}`}
        className="flex-row items-center gap-12 rounded border border-border bg-surface px-16 py-12 active:opacity-70 dark:border-border-dark dark:bg-surface-dark"
      >
        {selecionada?.icone ? (
          <Icone nome={selecionada.icone} tamanho={20} className="text-primary dark:text-primary-dark" />
        ) : null}
        <Text
          className={`flex-1 text-base ${
            selecionada
              ? 'text-text-primary dark:text-text-primary-dark'
              : 'text-text-secondary dark:text-text-secondary-dark'
          }`}
        >
          {selecionada ? selecionada.label : placeholder}
        </Text>
        <Icone nome="chevron-down" tamanho={18} className="text-text-secondary dark:text-text-secondary-dark" />
      </Pressable>

      <Modal visible={aberto} transparent animationType="slide" onRequestClose={fechar}>
        <Pressable className="flex-1 justify-end bg-black/50" onPress={fechar}>
          <Pressable className="max-h-[75%] gap-12 rounded-t-lg bg-surface px-16 pb-48 dark:bg-surface-dark">
            <View className="items-center pt-12">
              <View className="h-4 w-[40px] rounded-full bg-border dark:bg-border-dark" />
            </View>
            <Text className="text-lg font-bold text-text-primary dark:text-text-primary-dark">{label}</Text>
            {opcoes.length >= MINIMO_PARA_BUSCA ? (
              <View className="flex-row items-center gap-8 rounded border border-border px-12 dark:border-border-dark">
                <Icone nome="search" tamanho={18} className="text-text-secondary dark:text-text-secondary-dark" />
                <TextInput
                  value={busca}
                  onChangeText={setBusca}
                  placeholder="Buscar"
                  placeholderTextColor="#93A4B8"
                  className="flex-1 py-12 text-base text-text-primary dark:text-text-primary-dark"
                />
              </View>
            ) : null}
            <FlatList
              data={filtradas}
              keyExtractor={(item) => item.value}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => {
                const ativa = item.value === valor
                return (
                  <Pressable
                    onPress={() => {
                      onChange(item.value)
                      fechar()
                    }}
                    className={`flex-row items-center gap-12 rounded px-12 py-12 active:opacity-60 ${
                      ativa ? 'bg-primary-soft dark:bg-primary-soft-dark' : ''
                    }`}
                  >
                    {item.icone ? (
                      <Icone nome={item.icone} tamanho={20} className="text-text-secondary dark:text-text-secondary-dark" />
                    ) : null}
                    <Text
                      className={`flex-1 text-base ${
                        ativa
                          ? 'font-semibold text-primary dark:text-primary-dark'
                          : 'text-text-primary dark:text-text-primary-dark'
                      }`}
                    >
                      {item.label}
                    </Text>
                    {ativa ? <Icone nome="checkmark" tamanho={20} className="text-primary dark:text-primary-dark" /> : null}
                  </Pressable>
                )
              }}
              ListEmptyComponent={
                <Text className="py-16 text-center text-text-secondary dark:text-text-secondary-dark">
                  Nada encontrado.
                </Text>
              }
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  )
}
