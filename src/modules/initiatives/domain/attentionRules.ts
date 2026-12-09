// Regras puras dos pontos de atenção. Sem acesso ao Azure.

export type Realization = 'baixa' | 'atencao' | 'ok'

/** Converte número ou texto numérico (aceita vírgula decimal); null se vazio ou inválido. */
export function toNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string') {
    const text = value.trim().replace(',', '.')
    if (text === '') return null
    const parsed = Number(text)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

export function isBlank(value: unknown): boolean {
  return value === null || value === undefined || (typeof value === 'string' && value.trim() === '')
}

/** Meta utilizável: número maior que zero. */
export function hasTarget(meta: unknown): boolean {
  const value = toNumber(meta)
  return value !== null && value > 0
}

/** Realização = valor realizado ÷ meta. Null quando não há meta válida ou realizado. */
export function realizationRatio(meta: unknown, realizado: unknown): number | null {
  const target = toNumber(meta)
  const actual = toNumber(realizado)
  if (target === null || actual === null || target <= 0) return null
  return actual / target
}

export function classifyRealization(ratio: number): Realization {
  if (ratio < 0.5) return 'baixa'
  if (ratio < 0.8) return 'atencao'
  return 'ok'
}
