import type { Benefit, Initiative, WorkItemField } from './models'

// Contratos que a infra implementa. Os casos de uso dependem só destas interfaces (DIP).

export interface InitiativeRepository {
  listInitiatives(signal?: AbortSignal): Promise<Initiative[]>
  /** Busca os Beneficios pelos ids; itens de outro tipo são descartados pela infra. */
  listBenefits(ids: number[], signal?: AbortSignal): Promise<Benefit[]>
}

export interface FieldCatalogRepository {
  listFields(typeName: string, signal?: AbortSignal): Promise<WorkItemField[]>
}

/** Colunas escolhidas pelo usuário para cada tipo, por reference name. */
export interface ColumnPreferences {
  load(typeName: string): string[]
  save(typeName: string, referenceNames: string[]): void
}
