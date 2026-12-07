// Modelos do domínio de Iniciativas × Beneficios. Não conhecem o formato da API do Azure.

export interface WorkItemSummary {
  id: number
  type: string
  title: string
  state: string
  /** Campos crus do work item (ex.: 'Custom.ValorEsperado'). Valores podem ser texto, número, data ou identidade. */
  fields: Record<string, unknown>
}

export interface Initiative extends WorkItemSummary {
  /** Ids dos Beneficios ligados como filhos (Hierarchy-Forward). */
  benefitIds: number[]
}

export type Benefit = WorkItemSummary

/** Campo definido por um work item type (metadado, não o valor do item). */
export interface WorkItemField {
  referenceName: string
  name: string
  type: string
  required: boolean
  allowedValues: string[]
  isCustom: boolean
}
