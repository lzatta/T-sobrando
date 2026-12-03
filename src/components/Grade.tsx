import { Children, type ReactNode } from 'react'
import { View } from 'react-native'
import { useTelaLarga } from '../hooks/useTelaLarga'

type GradeProps = {
  // quantos cards por linha no PC; no celular fica sempre um embaixo do outro
  colunas: number
  children: ReactNode
}

// monta linha por linha com flex-1 em cada célula (funciona igual no navegador e no app);
// a última linha é completada com células vazias para os cards não esticarem
export function Grade({ colunas, children }: GradeProps) {
  const telaLarga = useTelaLarga()
  const itens = Children.toArray(children).filter(Boolean)

  if (!telaLarga || colunas <= 1) return <View className="gap-12">{itens}</View>

  const linhas: ReactNode[][] = []
  for (let indice = 0; indice < itens.length; indice += colunas) linhas.push(itens.slice(indice, indice + colunas))

  return (
    <View className="gap-16">
      {linhas.map((linha, indiceLinha) => (
        <View key={indiceLinha} className="flex-row items-stretch gap-16">
          {Array.from({ length: colunas }, (_, coluna) => (
            <View key={coluna} className="flex-1">
              {linha[coluna] ?? null}
            </View>
          ))}
        </View>
      ))}
    </View>
  )
}
