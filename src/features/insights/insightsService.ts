import { supabase } from '../../services/supabase'
import { calcularInsight, inicioDaJanela } from './calcularInsight'
import type { Insight, MetaPrioritaria } from './types'

type ParComCategoria = {
  id: string
  habito_ruim: { nome: string }
  habito_substituto: { nome: string }
  categoria_id: string
  categories: { nome: string } | null
}

// o hábito do desafio ativo vem primeiro, porque é nele que a pessoa está
// trabalhando agora; sem desafio, vale o hábito de maior prioridade que
// ainda não virou automático
async function getParDoInsight(userId: string): Promise<ParComCategoria | null> {
  const [{ data: desafios, error: erroDesafio }, { data: pares, error: erroPares }] = await Promise.all([
    supabase
      .from('challenges')
      .select('habito_par_id, status')
      .eq('user_id', userId)
      .in('status', ['ativo', 'consolidado']),
    supabase
      .from('habit_pairs')
      .select('id, habito_ruim, habito_substituto, categoria_id, categories(nome)')
      .eq('user_id', userId)
      .not('categoria_id', 'is', null)
      .order('prioridade', { ascending: true }),
  ])
  if (erroDesafio) throw erroDesafio
  if (erroPares) throw erroPares

  const idAtivo = desafios.find((desafio) => desafio.status === 'ativo')?.habito_par_id
  const idsConsolidados = desafios
    .filter((desafio) => desafio.status === 'consolidado')
    .map((desafio) => desafio.habito_par_id)
  const lista = (pares as unknown as ParComCategoria[]).filter((par) => !idsConsolidados.includes(par.id))
  return lista.find((par) => par.id === idAtivo) ?? lista[0] ?? null
}

async function getMetaPrioritaria(userId: string): Promise<MetaPrioritaria | null> {
  const { data, error } = await supabase
    .from('goals')
    .select('nome, valor_alvo, valor_atual')
    .eq('user_id', userId)
    .order('prioridade', { ascending: true })
  if (error) throw error

  const meta = data.find((item) => Number(item.valor_atual) < Number(item.valor_alvo))
  return meta ? { nome: meta.nome, valorAlvo: Number(meta.valor_alvo), valorAtual: Number(meta.valor_atual) } : null
}

export async function getInsight(userId: string, hoje: Date = new Date()): Promise<Insight | null> {
  const par = await getParDoInsight(userId)
  if (!par) return null

  const [{ data: gastos, error: erroGastos }, { data: primeira, error: erroPrimeira }, meta] = await Promise.all([
    supabase
      .from('transactions')
      .select('valor, data')
      .eq('user_id', userId)
      .eq('tipo', 'despesa')
      .eq('category_id', par.categoria_id)
      .gte('data', inicioDaJanela(hoje)),
    supabase.from('transactions').select('data').eq('user_id', userId).order('data', { ascending: true }).limit(1),
    getMetaPrioritaria(userId),
  ])
  if (erroGastos) throw erroGastos
  if (erroPrimeira) throw erroPrimeira

  return calcularInsight(
    {
      habitoRuimNome: par.habito_ruim.nome,
      substitutoNome: par.habito_substituto.nome,
      categoriaNome: par.categories?.nome ?? '',
      gastos: gastos.map((gasto) => ({ valor: Number(gasto.valor), data: gasto.data })),
      primeiraTransacaoEm: primeira[0]?.data ?? null,
      meta,
    },
    hoje
  )
}
