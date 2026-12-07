import type { AzureConfig } from '../../../lib/azure/azureConfigStorage'
import { azureFetch } from '../../../lib/azure/client'
import type { AzureWiqlResult, AzureWorkItem } from '../../../lib/azure/types'
import type { Benefit, Initiative } from '../domain/models'
import type { InitiativeRepository } from '../domain/ports'
import { workItemsBatchPath, workItemsOfTypeWiql, wiqlPath } from './azureRoutes'
import { toInitiative, toWorkItemSummary } from './mappers'

const BATCH_SIZE = 200

export class AzureInitiativeRepository implements InitiativeRepository {
  config: AzureConfig
  project: string
  initiativeType: string
  benefitType: string

  constructor(config: AzureConfig, project: string, initiativeType: string, benefitType: string) {
    this.config = config
    this.project = project
    this.initiativeType = initiativeType
    this.benefitType = benefitType
  }

  async listInitiatives(signal?: AbortSignal): Promise<Initiative[]> {
    const { workItems } = await azureFetch<AzureWiqlResult>(this.config, wiqlPath(this.project), {
      method: 'POST',
      body: { query: workItemsOfTypeWiql(this.initiativeType) },
      signal,
    })
    const raw = await this.fetchBatch(
      workItems.map((item) => item.id),
      signal,
    )
    return raw.filter((item) => item.fields['System.WorkItemType'] === this.initiativeType).map(toInitiative)
  }

  async listBenefits(ids: number[], signal?: AbortSignal): Promise<Benefit[]> {
    if (ids.length === 0) return []
    const raw = await this.fetchBatch(ids, signal)
    return raw.filter((item) => item.fields['System.WorkItemType'] === this.benefitType).map(toWorkItemSummary)
  }

  // Sem `fields` de propósito, pelo mesmo motivo de api.ts: um campo ausente no processo derruba o lote.
  private async fetchBatch(ids: number[], signal?: AbortSignal): Promise<AzureWorkItem[]> {
    const items: AzureWorkItem[] = []
    for (let start = 0; start < ids.length; start += BATCH_SIZE) {
      const { value } = await azureFetch<{ value: (AzureWorkItem | null)[] }>(this.config, workItemsBatchPath(this.project), {
        method: 'POST',
        body: { ids: ids.slice(start, start + BATCH_SIZE), errorPolicy: 'omit', $expand: 'Relations' },
        signal,
      })
      for (const item of value) if (item) items.push(item)
    }
    return items
  }
}
