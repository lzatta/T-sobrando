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

// leve tingimento: verde para o que entrou, vermelho para o que saiu (leitura mais rápida)
const TINGIMENTO = {
  entrada: {
    escuro: 'linear-gradient(150deg, rgba(79, 217, 195, 0.16) 0%, rgba(79, 217, 195, 0.04) 100%)',
    claro: 'linear-gradient(150deg, rgba(14, 159, 138, 0.12) 0%, rgba(255, 255, 255, 0.9) 100%)',
  },
  saida: {
    escuro: 'linear-gradient(150deg, rgba(255, 122, 126, 0.16) 0%, rgba(255, 122, 126, 0.04) 100%)',
    claro: 'linear-gradient(150deg, rgba(229, 72, 77, 0.10) 0%, rgba(255, 255, 255, 0.9) 100%)',
  },
}

// "% em relação ao período anterior" do wireframe; sem mês anterior não compara
// gasto subindo é alerta (vermelho); receita subindo é bom (verde)
function comparacao(atual: number, anterior: number, tom: 'entrada' | 'saida') {
  if (anterior <= 0) return null
  const variacao = Math.round(((atual - anterior) / anterior) * 100)
  if (variacao === 0) return { texto: 'igual ao mês passado', bom: null }
  const subiu = variacao > 0
  return {
    texto: `${subiu ? '+' : ''}${variacao}% vs. mês passado`,
    bom: tom === 'entrada' ? subiu : !subiu,
  }
}

function fraseDoMes(sobrou: number, receitas: number, despesas: number) {
  if (receitas === 0 && despesas === 0) return 'Lance sua primeira receita ou despesa para começar.'
  if (sobrou >= 0 && receitas > 0) return `Você guardou ${Math.round((sobrou / receitas) * 100)}% do que entrou neste mês.`
  return 'Saiu mais do que entrou até agora. Veja abaixo para onde foi o dinheiro.'
}

type QuadroProps = {
  rotulo: string
  valor: number
  detalhe: ReturnType<typeof comparacao>
  tom: 'entrada' | 'saida'
}

function Quadro({ rotulo, valor, detalhe, tom }: QuadroProps) {
  const escuro = useTemaEscuro()
  return (
    <View
      className={`flex-1 gap-8 rounded-lg border p-16 ${
        tom === 'entrada' ? 'border-success/20 dark:border-success-dark/20' : 'border-error/20 dark:border-error-dark/20'
      }`}
      style={[
        {
          borderCurve: 'continuous',
          boxShadow: escuro ? '0 10px 28px rgba(0, 0, 0, 0.35)' : '0 6px 20px rgba(11, 36, 64, 0.06)',
        },
        fundoDegrade(escuro ? TINGIMENTO[tom].escuro : TINGIMENTO[tom].claro),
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
      {detalhe ? (
        <Text
          className={`text-xs font-semibold ${
            detalhe.bom === null
              ? 'text-text-secondary dark:text-text-secondary-dark'
              : detalhe.bom
                ? 'text-success dark:text-success-dark'
                : 'text-error dark:text-error-dark'
          }`}
        >
          {detalhe.texto}
        </Text>
      ) : null}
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
        <Quadro rotulo="Entrou" valor={receitas} detalhe={comparacao(receitas, receitasMesAnterior, 'entrada')} tom="entrada" />
        <Quadro rotulo="Saiu" valor={despesas} detalhe={comparacao(despesas, despesasMesAnterior, 'saida')} tom="saida" />
      </View>
    </View>
  )
}
