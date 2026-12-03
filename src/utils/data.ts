export function paraDataISO(data: Date) {
  const ano = data.getFullYear()
  const mes = String(data.getMonth() + 1).padStart(2, '0')
  const dia = String(data.getDate()).padStart(2, '0')
  return `${ano}-${mes}-${dia}`
}

// data sem hora ('2026-12-01') não pode passar por new Date(): vira UTC e,
// no horário de Brasília, mostra o dia anterior
export function formatarDataISO(dataISO: string) {
  const [ano, mes, dia] = dataISO.split('-')
  return `${dia}/${mes}/${ano}`
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

const MESES_POR_EXTENSO = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

export function mesPorExtenso(data: Date) {
  return MESES_POR_EXTENSO[data.getMonth()]
}

export function mesEAno(dataISO: string) {
  const [ano, mes] = dataISO.split('-')
  return `${MESES[Number(mes) - 1]}/${ano}`
}
