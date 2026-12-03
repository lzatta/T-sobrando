import { Link, type Href } from 'expo-router'
import { Pressable, Text } from 'react-native'

type LinkDeTextoProps = {
  href: Href
  children: string
  centralizado?: boolean
}

// o Link do expo-router não aplica className no texto: o estilo vai num Text de dentro
export function LinkDeTexto({ href, children, centralizado = false }: LinkDeTextoProps) {
  return (
    <Link href={href} asChild>
      <Pressable hitSlop={8} className={`active:opacity-60 ${centralizado ? 'self-center' : 'self-start'}`}>
        <Text className="font-semibold text-primary dark:text-primary-dark">{children}</Text>
      </Pressable>
    </Link>
  )
}
