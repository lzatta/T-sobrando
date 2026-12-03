import { Link, Stack } from 'expo-router'
import { ScrollView, Text, View } from 'react-native'
import { BotaoAjuda } from '../../components/BotaoAjuda'
import { Button } from '../../components/Button'
import { CampoMonetario } from '../../components/CampoMonetario'
import { Card } from '../../components/Card'
import { ChipsDeOpcao } from '../../components/ChipsDeOpcao'
import { Input } from '../../components/Input'
import { SegmentedToggle } from '../../components/SegmentedToggle'
import { SeletorData } from '../../components/SeletorData'
import { SeletorModal } from '../../components/SeletorModal'
import { iconeDaCategoria } from '../../constants/iconesCategorias'
import { INSTITUICOES } from '../../constants/instituicoes'
import { FORMAS_PAGAMENTO } from './types'
import { useNovaTransacao } from './useNovaTransacao'

function TituloDoBloco({ children }: { children: string }) {
  return <Text className="font-bold text-text-primary dark:text-text-primary-dark">{children}</Text>
}

export function NovaTransacaoScreen() {
  const {
    categoriasFiltradas,
    cartoes,
    formaPagamento,
    setFormaPagamento,
    ehCredito,
    ehBoleto,
    cardId,
    setCardId,
    parcelas,
    setParcelas,
    vencimento,
    setVencimento,
    tipo,
    alterarTipo,
    valor,
    setValor,
    instituicao,
    alterarInstituicao,
    instituicaoOutro,
    setInstituicaoOutro,
    categoryId,
    setCategoryId,
    descricao,
    setDescricao,
    data,
    setData,
    formError,
    isSaving,
    salvar,
  } = useNovaTransacao()

  const opcoesCategoria = categoriasFiltradas.map((categoria) => ({
    value: categoria.id,
    label: categoria.nome,
    icone: iconeDaCategoria(categoria.nome),
  }))
  const faltaCartao = ehCredito && cartoes.length === 0

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-16 px-16 pt-16 pb-48"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Stack.Screen options={{ headerRight: () => <BotaoAjuda tela="novaTransacao" /> }} />

      <SegmentedToggle
        opcoes={[
          { value: 'despesa', label: 'Despesa' },
          { value: 'receita', label: 'Receita' },
        ]}
        valor={tipo}
        onChange={alterarTipo}
      />

      <Card>
        <CampoMonetario
          label={tipo === 'despesa' ? 'Quanto você gastou?' : 'Quanto você recebeu?'}
          value={valor}
          onChangeValue={setValor}
          destaque
        />
      </Card>

      {tipo === 'despesa' ? (
        <Card className="gap-16">
          <TituloDoBloco>Como você pagou?</TituloDoBloco>
          <ChipsDeOpcao opcoes={FORMAS_PAGAMENTO} valor={formaPagamento} onChange={setFormaPagamento} />

          {ehCredito && cartoes.length > 0 ? (
            <SeletorModal
              label="Cartão"
              opcoes={cartoes.map((cartao) => ({ value: cartao.id, label: cartao.nome, icone: 'card' as const }))}
              valor={cardId}
              onChange={setCardId}
            />
          ) : null}

          {faltaCartao ? (
            <View className="gap-8 rounded bg-primary-soft p-12 dark:bg-primary-soft-dark">
              <Text className="text-text-primary dark:text-text-primary-dark">
                Para lançar no crédito, cadastre o cartão primeiro.
              </Text>
              <Link href="/(app)/cartoes" className="font-semibold text-primary dark:text-primary-dark">
                Cadastrar cartão
              </Link>
            </View>
          ) : null}

          {ehBoleto ? (
            <SeletorData label="Vencimento da 1ª parcela" valor={vencimento} onChange={setVencimento} />
          ) : null}

          {(ehCredito && !faltaCartao) || ehBoleto ? (
            <Input label="Em quantas vezes?" keyboardType="number-pad" value={parcelas} onChangeText={setParcelas} />
          ) : null}
        </Card>
      ) : null}

      <Card className="gap-16">
        <TituloDoBloco>Detalhes</TituloDoBloco>

        {opcoesCategoria.length > 0 ? (
          <SeletorModal
            label="Categoria"
            opcoes={opcoesCategoria}
            valor={categoryId}
            onChange={setCategoryId}
            placeholder="Escolha a categoria"
          />
        ) : (
          <View className="gap-8">
            <Text className="text-text-secondary dark:text-text-secondary-dark">
              Você ainda não tem nenhuma categoria de {tipo === 'despesa' ? 'despesa' : 'receita'} cadastrada.
            </Text>
            <Link href="/(app)/categorias" className="font-semibold text-primary dark:text-primary-dark">
              Criar uma categoria
            </Link>
          </View>
        )}

        <Input
          label="Descrição (opcional)"
          placeholder={tipo === 'despesa' ? 'Ex.: almoço com a equipe' : 'Ex.: salário de dezembro'}
          value={descricao}
          onChangeText={setDescricao}
        />

        <SeletorData label="Data" valor={data} onChange={setData} maximumDate={new Date()} />

        {!ehCredito ? (
          <SeletorModal
            label={tipo === 'despesa' ? 'Saiu de qual banco?' : 'Entrou em qual banco?'}
            opcoes={INSTITUICOES}
            valor={instituicao}
            onChange={alterarInstituicao}
            placeholder="Escolha o banco"
          />
        ) : null}

        {!ehCredito && instituicao === 'outro' ? (
          <Input label="Qual banco?" value={instituicaoOutro} onChangeText={setInstituicaoOutro} />
        ) : null}
      </Card>

      {formError ? <Text className="text-center text-error dark:text-error-dark">{formError}</Text> : null}

      <Button label="Salvar" onPress={salvar} loading={isSaving} disabled={opcoesCategoria.length === 0 || faltaCartao} />
    </ScrollView>
  )
}
