import { describe, expect, it } from 'vitest'
import type { AzureWorkItem } from '../../../lib/azure/types'
import { HIERARCHY_FORWARD } from './azureRoutes'
import { relatedIds, toInitiative } from './mappers'

const raw: AzureWorkItem = {
  id: 10,
  fields: {
    'System.WorkItemType': 'Iniciativa',
    'System.Title': 'Reduzir custo',
    'System.State': 'Active',
    'Custom.ValorEsperado': 1500,
  },
  relations: [
    { rel: HIERARCHY_FORWARD, url: 'https://dev.azure.com/org/_apis/wit/workItems/21' },
    { rel: HIERARCHY_FORWARD, url: 'https://dev.azure.com/org/_apis/wit/workItems/22' },
    { rel: 'System.LinkTypes.Related-Forward', url: 'https://dev.azure.com/org/_apis/wit/workItems/99' },
    { rel: HIERARCHY_FORWARD, url: 'https://dev.azure.com/org/_apis/wit/workItems/abc' },
  ],
}

describe('relatedIds', () => {
  it('pega só os ids do tipo de relação pedido e ignora urls inválidas', () => {
    expect(relatedIds(raw.relations, HIERARCHY_FORWARD)).toEqual([21, 22])
  })

  it('devolve lista vazia sem relações', () => {
    expect(relatedIds(undefined, HIERARCHY_FORWARD)).toEqual([])
  })
})

describe('toInitiative', () => {
  it('mapeia título, estado, campos crus e os Beneficios filhos', () => {
    const initiative = toInitiative(raw)
    expect(initiative).toMatchObject({
      id: 10,
      type: 'Iniciativa',
      title: 'Reduzir custo',
      state: 'Active',
      benefitIds: [21, 22],
    })
    expect(initiative.fields['Custom.ValorEsperado']).toBe(1500)
  })
})
