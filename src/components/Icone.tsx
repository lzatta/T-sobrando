import Ionicons from '@expo/vector-icons/Ionicons'
import { cssInterop } from 'nativewind'
import type { ComponentProps } from 'react'

// deixa a cor do ícone vir das classes do tema (text-primary, dark:…),
// assim ícone e texto usam a mesma fonte de cores
cssInterop(Ionicons, { className: { target: 'style', nativeStyleToProp: { color: true } } })

export type NomeIcone = ComponentProps<typeof Ionicons>['name']

type IconeProps = {
  nome: NomeIcone
  tamanho?: number
  className?: string
}

export function Icone({ nome, tamanho = 22, className = 'text-text-primary dark:text-text-primary-dark' }: IconeProps) {
  return <Ionicons name={nome} size={tamanho} className={className} />
}
