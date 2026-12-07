import type { AzureWorkItem, AzureWorkItemRelation } from '../../../lib/azure/types'
import type { Initiative, WorkItemSummary } from '../domain/models'
import { HIERARCHY_FORWARD } from './azureRoutes'

function text(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value)
}

/** Ids dos itens ligados por um tipo de relação; a URL do link termina em /workItems/{id}. */
export function relatedIds(relations: AzureWorkItemRelation[] | undefined, rel: string): number[] {
  const ids: number[] = []
  for (const relation of relations ?? []) {
    if (relation.rel !== rel) continue
    const id = Number(relation.url.split('/').pop())
    if (Number.isInteger(id) && id > 0) ids.push(id)
  }
  return ids
}

export function toWorkItemSummary(raw: AzureWorkItem): WorkItemSummary {
  return {
    id: raw.id,
    type: text(raw.fields['System.WorkItemType']),
    title: text(raw.fields['System.Title']),
    state: text(raw.fields['System.State']),
    fields: raw.fields,
  }
}

export function toInitiative(raw: AzureWorkItem): Initiative {
  return { ...toWorkItemSummary(raw), benefitIds: relatedIds(raw.relations, HIERARCHY_FORWARD) }
}
