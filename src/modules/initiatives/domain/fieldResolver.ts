import type { WorkItemField } from './models'

// Campos são achados pelo nome exibido no Azure (não pelo reference name Custom.*).
// Os nomes seguem os cabeçalhos do schema de iniciativa e de benefício.
export const FIELD_NAMES = {
  score: 'Score',
  kpi: 'KPI_Indicador',
  meta: 'Meta de Valor',
  realizado: 'Valor Realizado',
} as const

export type FieldRef = string | null

export interface InitiativeRefs {
  score: FieldRef
}

export interface BenefitRefs {
  kpi: FieldRef
  meta: FieldRef
  realizado: FieldRef
}

/** Minúsculas, sem acentos, e `_` equivale a espaço. */
export function normalizeFieldName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[_\s]+/g, ' ')
    .trim()
}

export function resolveFieldRef(fields: WorkItemField[], displayName: string): FieldRef {
  const target = normalizeFieldName(displayName)
  return fields.find((field) => normalizeFieldName(field.name) === target)?.referenceName ?? null
}

export function resolveInitiativeRefs(fields: WorkItemField[]): InitiativeRefs {
  return { score: resolveFieldRef(fields, FIELD_NAMES.score) }
}

export function resolveBenefitRefs(fields: WorkItemField[]): BenefitRefs {
  return {
    kpi: resolveFieldRef(fields, FIELD_NAMES.kpi),
    meta: resolveFieldRef(fields, FIELD_NAMES.meta),
    realizado: resolveFieldRef(fields, FIELD_NAMES.realizado),
  }
}
