import type { WorkItemField } from '../domain/models'
import type { FieldCatalogRepository } from '../domain/ports'

/** Lista todos os campos de um work item type; o filtro de customizados fica no domínio (selectFieldsForDisplay). */
export class ListTypeFields {
  repository: FieldCatalogRepository

  constructor(repository: FieldCatalogRepository) {
    this.repository = repository
  }

  execute(typeName: string, signal?: AbortSignal): Promise<WorkItemField[]> {
    return this.repository.listFields(typeName, signal)
  }
}
