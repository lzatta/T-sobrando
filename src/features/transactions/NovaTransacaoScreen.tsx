import { Link } from 'expo-router'
import { ScrollView, Text, View } from 'react-native'
import { Button } from '../../components/Button'
import { CampoMonetario } from '../../components/CampoMonetario'
import { Input } from '../../components/Input'
import { SegmentedToggle } from '../../components/SegmentedToggle'
import { SeletorData } from '../../components/SeletorData'
import { SeletorModal } from '../../components/SeletorModal'
import { INSTITUICOES } from '../../constants/instituicoes'
import { FORMAS_PAGAMENTO } from './types'
import { useNovaTransacao } from './useNovaTransacao'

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

  const opcoesCategoria = categoriasFiltradas.map((categoria) => ({ value: categoria.id, label: categoria.nome }))
  const faltaCartao = ehCredito && cartoes.length === 0

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-16 px-24 pt-24 pb-32"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <SegmentedToggle
        opcoes={[
          { value: 'despesa', label: 'Despesa' },
          { value: 'receita', label: 'Receita' },
        ]}
        valor={tipo}
        onChange={alterarTipo}
      />

      <CampoMonetario label="Valor" value={valor} onChangeValue={setValor} />

      <Input label="Descrição (opcional)" value={descricao} onChangeText={setDescricao} />

      <SeletorData label="Data" valor={data} onChange={setData} maximumDate={new Date()} />

      {tipo === 'despesa' ? (
        <SeletorModal
          label="Forma de pagamento"
          opcoes={FORMAS_PAGAMENTO}
          valor={formaPagamento}
          onChange={(valor) => setFormaPagamento(valor as typeof formaPagamento)}
        />
      ) : null}

      {ehCredito && cartoes.length > 0 ? (
        <SeletorModal
          label="Cartão"
          opcoes={cartoes.map((cartao) => ({ value: cartao.id, label: cartao.nome }))}
          valor={cardId}
          onChange={setCardId}
        />
      ) : null}

      {faltaCartao ? (
        <View className="gap-8">
          <Text className="text-text-secondary dark:text-text-secondary-dark">
            Para lançar no crédito, cadastre o cartão primeiro.
          </Text>
          <Link href="/(app)/cartoes" className="text-primary">
            Cadastrar cartão
          </Link>
        </View>
      ) : null}

      {ehBoleto ? (
        <SeletorData label="Vencimento da 1ª parcela" valor={vencimento} onChange={setVencimento} />
      ) : null}

      {(ehCredito && !faltaCartao) || ehBoleto ? (
        <Input label="Parcelas" keyboardType="number-pad" value={parcelas} onChangeText={setParcelas} />
      ) : null}

      {!ehCredito ? (
        <SeletorModal
          label="Instituição"
          opcoes={INSTITUICOES}
          valor={instituicao}
          onChange={alterarInstituicao}
          placeholder="Selecione a instituição"
        />
      ) : null}

      {!ehCredito && instituicao === 'outro' && (
        <Input label="Qual?" value={instituicaoOutro} onChangeText={setInstituicaoOutro} />
      )}

      {opcoesCategoria.length > 0 ? (
        <SeletorModal
          label="Categoria"
          opcoes={opcoesCategoria}
          valor={categoryId}
          onChange={setCategoryId}
          placeholder="Selecione a categoria"
        />
      ) : (
        <View className="gap-8">
          <Text className="text-text-secondary dark:text-text-secondary-dark">
            Você ainda não tem nenhuma categoria de {tipo === 'despesa' ? 'despesa' : 'receita'} cadastrada.
          </Text>
          <Link href="/(app)/categorias" className="text-primary">
            Criar uma categoria
          </Link>
        </View>
      )}

      {formError ? <Text className="text-error">{formError}</Text> : null}

      <Button label="Salvar" onPress={salvar} loading={isSaving} disabled={opcoesCategoria.length === 0 || faltaCartao} />
    </ScrollView>
  )
}
