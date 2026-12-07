import type { AzureConfig } from '../../../lib/azure/azureConfigStorage'
import { azureFetch } from '../../../lib/azure/client'
import type { WorkItemField } from '../domain/models'
import type { FieldCatalogRepository } from '../domain/ports'
import { isCustomReferenceName } from '../domain/fieldClassification'
import { workItemTypeFieldsPath } from './azureRoutes'

// Subconjunto de WorkItemTypeFieldWithReferences (api-version 7.1).
interface RawTypeField {
  referenceName: string
  name: string
  type?: string
  alwaysRequired?: boolean
  allowedValues?: unknown[]
}

export class AzureFieldCatalogRepository implements FieldCatalogRepository {
  config: AzureConfig
  project: string

  constructor(config: AzureConfig, project: string) {
    this.config = config
    this.project = project
  }

  async listFields(typeName: string, signal?: AbortSignal): Promise<WorkItemField[]> {
    const { value } = await azureFetch<{ value: RawTypeField[] }>(this.config, workItemTypeFieldsPath(this.project, typeName), {
      signal,
    })
    return value
      .map((raw) => ({
        referenceName: raw.referenceName,
        name: raw.name,
        type: raw.type ?? 'desconhecido',
        required: raw.alwaysRequired === true,
        allowedValues: (raw.allowedValues ?? []).map(String),
        isCustom: isCustomReferenceName(raw.referenceName),
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  }
}
