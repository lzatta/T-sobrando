import { Text, View } from 'react-native'
import { Icone } from '../../../components/Icone'
import { RotuloPequeno } from '../../../components/RotuloPequeno'
import { ValorEmDestaque } from '../../../components/ValorEmDestaque'
import { useTemaEscuro } from '../../../hooks/useTemaEscuro'
import { mesPorExtenso } from '../../../utils/data'
import { fundoDegrade } from '../../../utils/degrade'

type CartaoSobrandoProps = {
  sobrou: number
  receitas: number
  despesas: number
  receitasMesAnterior: number
  despesasMesAnterior: number
}

const VIDRO_ESCURO = 'linear-gradient(150deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.04) 100%)'
const VIDRO_CLARO = 'linear-gradient(150deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.7) 100%)'

// "% em relação ao período anterior" do wireframe; sem mês anterior não compara
function comparacao(atual: number, anterior: number) {
  if (anterior <= 0) return null
  const variacao = Math.round(((atual - anterior) / anterior) * 100)
  if (variacao === 0) return 'igual ao mês passado'
  return `${variacao > 0 ? '+' : ''}${variacao}% vs. mês passado`
}

function fraseDoMes(sobrou: number, receitas: number, despesas: number) {
  if (receitas === 0 && despesas === 0) return 'Lance sua primeira receita ou despesa para começar.'
  if (sobrou >= 0 && receitas > 0) return `Você guardou ${Math.round((sobrou / receitas) * 100)}% do que entrou neste mês.`
  return 'Saiu mais do que entrou até agora. Veja abaixo para onde foi o dinheiro.'
}

type QuadroProps = {
  rotulo: string
  valor: number
  detalhe: string | null
  tom: 'entrada' | 'saida'
}

function Quadro({ rotulo, valor, detalhe, tom }: QuadroProps) {
  const escuro = useTemaEscuro()
  return (
    <View
      className="flex-1 gap-8 rounded-lg border border-white/60 p-16 dark:border-white/10"
      style={[
        {
          borderCurve: 'continuous',
          boxShadow: escuro ? '0 12px 32px rgba(10, 108, 176, 0.25)' : '0 6px 20px rgba(11, 36, 64, 0.08)',
        },
        fundoDegrade(escuro ? VIDRO_ESCURO : VIDRO_CLARO),
      ]}
    >
      <View className="flex-row items-center gap-8">
        <View
          className={`h-[28px] w-[28px] items-center justify-center rounded-full ${tom === 'entrada' ? 'bg-success/20' : 'bg-error/20'}`}
        >
          <Icone
            nome={tom === 'entrada' ? 'arrow-down' : 'arrow-up'}
            tamanho={16}
            className={tom === 'entrada' ? 'text-success dark:text-success-dark' : 'text-error dark:text-error-dark'}
          />
        </View>
        <RotuloPequeno>{rotulo}</RotuloPequeno>
      </View>
      <ValorEmDestaque valor={valor} className="text-xl font-bold text-text-primary dark:text-text-primary-dark" />
      {detalhe ? <Text className="text-xs text-text-secondary dark:text-text-secondary-dark">{detalhe}</Text> : null}
    </View>
  )
}

// o número principal fica direto sobre o degradê do topo, sem caixa em volta (visual do Vaulta)
export function CartaoSobrando({ sobrou, receitas, despesas, receitasMesAnterior, despesasMesAnterior }: CartaoSobrandoProps) {
  const positivo = sobrou >= 0

  return (
    <View className="gap-16">
      <View className="gap-4">
        <RotuloPequeno>{`${positivo ? 'Tá sobrando' : 'Faltando'} em ${mesPorExtenso(new Date())}`}</RotuloPequeno>
        <ValorEmDestaque
          valor={Math.abs(sobrou)}
          className={`text-5xl font-bold ${positivo ? 'text-text-primary dark:text-text-primary-dark' : 'text-error dark:text-error-dark'}`}
        />
        <Text className="text-text-secondary dark:text-text-secondary-dark">{fraseDoMes(sobrou, receitas, despesas)}</Text>
      </View>

      <View className="flex-row gap-12">
        <Quadro rotulo="Entrou" valor={receitas} detalhe={comparacao(receitas, receitasMesAnterior)} tom="entrada" />
        <Quadro rotulo="Saiu" valor={despesas} detalhe={comparacao(despesas, despesasMesAnterior)} tom="saida" />
      </View>
    </View>
  )
}
