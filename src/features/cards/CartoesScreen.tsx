import { useState } from 'react'
import { Alert, Pressable, ScrollView, Text, View } from 'react-native'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { formatarDataISO } from '../../utils/data'
import { formatarMoeda } from '../../utils/moeda'
import { AvisosDeVencimento } from './components/AvisosDeVencimento'
import { FormCartao } from './components/FormCartao'
import { SimulacaoCompra } from './components/SimulacaoCompra'
import type { Cartao, Fatura } from './types'
import { useCartoes } from './useCartoes'

const FATURAS_POR_CARTAO = 2

function Titulo({ children }: { children: string }) {
  return <Text className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">{children}</Text>
}

function TextoSecundario({ children }: { children: React.ReactNode }) {
  return <Text className="text-text-secondary dark:text-text-secondary-dark">{children}</Text>
}

export function CartoesScreen() {
  const { cartoes, painel, error, adicionarCartao, removerCartao, pagar } = useCartoes()
  const [mostrarForm, setMostrarForm] = useState(false)

  const proximasFaturas = cartoes.flatMap((cartao) =>
    painel.faturas.filter((fatura) => fatura.cartao.id === cartao.id).slice(0, FATURAS_POR_CARTAO)
  )

  function pedirPagamento(fatura: Fatura) {
    Alert.alert(
      'Pagar fatura',
      `A fatura de ${formatarMoeda(fatura.total)} do ${fatura.cartao.nome} sai do seu saldo hoje. Confirma?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Paguei', onPress: () => pagar(fatura).catch((err) => console.error('[CartoesScreen] pagar:', err)) },
      ]
    )
  }

  async function pedirExclusao(cartao: Cartao) {
    const resultado = await removerCartao(cartao.id)
    if (!resultado.excluido) {
      Alert.alert('Cartão com compras', 'Esse cartão tem compras registradas. Exclua as compras antes de excluir o cartão.')
    }
  }

  async function salvarCartao(...args: Parameters<typeof adicionarCartao>) {
    await adicionarCartao(...args)
    setMostrarForm(false)
  }

  return (
    <ScrollView
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-24 px-24 pt-24 pb-32"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {error ? <Text className="text-error">{error}</Text> : null}

      <AvisosDeVencimento avisos={painel.avisos} />

      <View className="gap-12">
        <Titulo>Faturas</Titulo>
        {proximasFaturas.length === 0 ? <TextoSecundario>Nenhuma fatura em aberto.</TextoSecundario> : null}
        {proximasFaturas.map((fatura) => (
          <Card key={`${fatura.cartao.id}:${fatura.vencimento}`} className="flex-row items-center justify-between">
            <View className="flex-1 gap-4">
              <Text className="text-text-primary dark:text-text-primary-dark">{fatura.cartao.nome}</Text>
              <TextoSecundario>Vence em {formatarDataISO(fatura.vencimento)}</TextoSecundario>
              <Text className="font-semibold text-text-primary dark:text-text-primary-dark">
                {formatarMoeda(fatura.total)}
              </Text>
            </View>
            <Button label="Paguei" variant="secondary" onPress={() => pedirPagamento(fatura)} />
          </Card>
        ))}
      </View>

      {painel.boletos.length > 0 ? (
        <View className="gap-12">
          <Titulo>Boletos nos próximos 60 dias</Titulo>
          {painel.boletos.map((boleto) => (
            <Card key={boleto.id} className="flex-row items-center justify-between">
              <View className="flex-1 gap-4">
                <Text className="text-text-primary dark:text-text-primary-dark">{boleto.descricao}</Text>
                <TextoSecundario>
                  Vence em {formatarDataISO(boleto.vencimento)}
                  {boleto.total_parcelas ? ` · parcela ${boleto.parcela} de ${boleto.total_parcelas}` : ''}
                </TextoSecundario>
              </View>
              <Text className="font-semibold text-text-primary dark:text-text-primary-dark">
                {formatarMoeda(boleto.valor)}
              </Text>
            </Card>
          ))}
        </View>
      ) : null}

      {painel.comprasEmAberto.length > 0 ? (
        <View className="gap-12">
          <Titulo>Compras parceladas</Titulo>
          {painel.comprasEmAberto.map((compra) => (
            <Card key={compra.compraId} className="flex-row items-center justify-between">
              <View className="flex-1 gap-4">
                <Text className="text-text-primary dark:text-text-primary-dark">{compra.descricao}</Text>
                <TextoSecundario>
                  Faltam {compra.parcelasQueFaltam} de {compra.totalParcelas} parcelas
                </TextoSecundario>
              </View>
              <Text className="font-semibold text-text-primary dark:text-text-primary-dark">
                {formatarMoeda(compra.valorQueFalta)}
              </Text>
            </Card>
          ))}
        </View>
      ) : null}

      {cartoes.length > 0 ? <SimulacaoCompra cartoes={cartoes} faturas={painel.faturas} /> : null}

      <View className="gap-12">
        <Titulo>Seus cartões</Titulo>
        {cartoes.length === 0 && !mostrarForm ? (
          <TextoSecundario>
            Cadastre seu cartão com o dia que a fatura fecha e o dia que vence. Assim o app sabe em qual fatura cai cada
            compra.
          </TextoSecundario>
        ) : null}
        {cartoes.map((cartao) => (
          <Card key={cartao.id} className="flex-row items-center justify-between">
            <View className="flex-1 gap-4">
              <Text className="text-text-primary dark:text-text-primary-dark">{cartao.nome}</Text>
              <TextoSecundario>
                Fecha dia {cartao.dia_fechamento}, vence dia {cartao.dia_vencimento}
              </TextoSecundario>
            </View>
            <Pressable onPress={() => pedirExclusao(cartao)}>
              <Text className="text-error">Excluir</Text>
            </Pressable>
          </Card>
        ))}
        {mostrarForm ? (
          <Card>
            <FormCartao onSalvar={salvarCartao} onCancelar={() => setMostrarForm(false)} />
          </Card>
        ) : (
          <Button label="Adicionar cartão" variant="secondary" onPress={() => setMostrarForm(true)} />
        )}
      </View>
    </ScrollView>
  )
}
