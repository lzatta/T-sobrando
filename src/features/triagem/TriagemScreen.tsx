import { ScrollView, Text, TextInput, View } from 'react-native'
import { BarraPercentual } from '../../components/BarraPercentual'
import { Button } from '../../components/Button'
import { OpcaoCard } from '../../components/OpcaoCard'
import { useTriagem } from './useTriagem'

export function TriagemScreen() {
  const {
    passoAtual,
    totalPassos,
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
  } = useTriagem()

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="grow justify-center gap-24 px-16 py-48"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <View className="gap-8">
        <Text className="text-sm font-semibold text-text-secondary dark:text-text-secondary-dark">
          Pergunta {passoAtual} de {totalPassos}
        </Text>
        <BarraPercentual percentual={(passoAtual / totalPassos) * 100} />
      </View>

      <Text className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{pergunta.texto}</Text>

      {pergunta.tipo === 'escolha' && (
        <View className="gap-12">
          {pergunta.opcoes.map((opcao) => (
            <OpcaoCard
              key={opcao.value}
              label={opcao.label}
              selected={
                pergunta.multipla
                  ? ((respostas[pergunta.id] as string[] | undefined)?.includes(opcao.value) ?? false)
                  : respostas[pergunta.id] === opcao.value
              }
              onPress={() => selecionarOpcao(opcao.value)}
            />
          ))}

          {mostrarCampoOutro && (
            <TextInput
              placeholder="Conte com suas palavras"
              placeholderTextColor="#93A4B8"
              value={textoOutro}
              onChangeText={atualizarOutro}
              className="rounded border border-border bg-surface px-16 py-12 text-base text-text-primary dark:border-border-dark dark:bg-surface-dark dark:text-text-primary-dark"
            />
          )}
        </View>
      )}

      {pergunta.tipo === 'texto' && (
        <TextInput
          placeholder="Escreva aqui (opcional)"
          placeholderTextColor="#93A4B8"
          value={respostas[pergunta.id] ?? ''}
          onChangeText={atualizarTexto}
          multiline
          className="min-h-[96px] rounded border border-border bg-surface px-16 py-12 text-base text-text-primary dark:border-border-dark dark:bg-surface-dark dark:text-text-primary-dark"
        />
      )}

      {error ? <Text className="text-error">{error}</Text> : null}

      <View className="gap-12">
        <Button
          label={isLastStep ? 'Concluir' : 'Próximo'}
          onPress={avancar}
          loading={isFinishing}
          disabled={!podeAvancar}
        />
        {!isFirstStep && <Button label="Voltar" variant="secondary" onPress={voltar} />}
      </View>
    </ScrollView>
  )
}
