import { Text } from 'react-native'
import { formatarMoeda } from '../utils/moeda'

type ValorEmDestaqueProps = {
  valor: number
  className?: string
}

// "R$ 1.850" forte e ",00" apagado, como nos apps de banco
export function ValorEmDestaque({ valor, className = 'text-4xl font-bold text-text-primary dark:text-text-primary-dark' }: ValorEmDestaqueProps) {
  const texto = formatarMoeda(valor)
  const virgula = texto.lastIndexOf(',')
  return (
    <Text className={className} numberOfLines={1} adjustsFontSizeToFit>
      {texto.slice(0, virgula)}
      {/* opacidade dentro de texto não funciona no Android: o apagado vem da cor */}
      <Text className="text-text-secondary dark:text-text-secondary-dark">{texto.slice(virgula)}</Text>
    </Text>
  )
}
