import { FlatList, Text, View } from 'react-native'
import { Card } from '../../components/Card'
import { IconeRedondo } from '../../components/IconeRedondo'
import { formatarMoeda } from '../../utils/moeda'
import { useExtratoInstituicao } from './useExtratoInstituicao'

export function ExtratoInstituicaoScreen() {
  const { itens, isLoading, error } = useExtratoInstituicao()

  return (
    <FlatList
      className="flex-1 bg-background dark:bg-background-dark"
      contentContainerClassName="gap-8 px-16 pt-16 pb-48"
      data={itens}
      keyExtractor={(item) => item.chave}
      refreshing={isLoading}
      ListHeaderComponent={error ? <Text className="mb-12 text-error">{error}</Text> : undefined}
      ListEmptyComponent={
        !isLoading ? (
          <Card className="items-center gap-8 py-24">
            <IconeRedondo nome="business-outline" tamanho="lg" />
            <Text className="text-center text-text-secondary dark:text-text-secondary-dark">
              Nenhuma transação registrada ainda.
            </Text>
          </Card>
        ) : undefined
      }
      renderItem={({ item }) => (
        <Card className="flex-row items-center gap-12">
          <IconeRedondo nome="business-outline" tom={item.saldo >= 0 ? 'primary' : 'error'} />
          <View className="flex-1">
            <Text className="font-semibold text-text-primary dark:text-text-primary-dark">{item.nome}</Text>
          </View>
          <Text
            className={`font-bold ${item.saldo >= 0 ? 'text-success dark:text-success-dark' : 'text-error dark:text-error-dark'}`}
          >
            {formatarMoeda(item.saldo)}
          </Text>
        </Card>
      )}
    />
  )
}
