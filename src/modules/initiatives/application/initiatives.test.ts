import { describe, expect, it, vi } from 'vitest'
import type { Initiative } from '../domain/models'
import type { ColumnPreferences, InitiativeRepository } from '../domain/ports'
import { ListBenefitsOfInitiative } from './ListBenefitsOfInitiative'
import { ManageVisibleColumns } from './ManageVisibleColumns'

const initiative = (benefitIds: number[]): Initiative => ({
  id: 1,
  type: 'Iniciativa',
  title: 'Teste',
  state: 'Active',
  fields: {},
  benefitIds,
})

describe('ListBenefitsOfInitiative', () => {
  it('não consulta o repositório quando a iniciativa não tem Beneficios', async () => {
    const listBenefits = vi.fn()
    const repository = { listInitiatives: vi.fn(), listBenefits } as unknown as InitiativeRepository
    await expect(new ListBenefitsOfInitiative(repository).execute(initiative([]))).resolves.toEqual([])
    expect(listBenefits).not.toHaveBeenCalled()
  })

  it('busca os Beneficios pelos ids da iniciativa', async () => {
    const listBenefits = vi.fn().mockResolvedValue([{ id: 21 }])
    const repository = { listInitiatives: vi.fn(), listBenefits } as unknown as InitiativeRepository
    await expect(new ListBenefitsOfInitiative(repository).execute(initiative([21]))).resolves.toEqual([{ id: 21 }])
    expect(listBenefits).toHaveBeenCalledWith([21], undefined)
  })
})

function memoryPreferences(): ColumnPreferences {
  const store = new Map<string, string[]>()
  return {
    load: (typeName) => store.get(typeName) ?? [],
    save: (typeName, referenceNames) => {
      store.set(typeName, referenceNames)
    },
  }
}

describe('ManageVisibleColumns', () => {
  it('marca e desmarca colunas por tipo, sem misturar os tipos', () => {
    const columns = new ManageVisibleColumns(memoryPreferences())
    expect(columns.toggle('Iniciativa', 'Custom.Valor')).toEqual(['Custom.Valor'])
    expect(columns.toggle('Iniciativa', 'Custom.Prazo')).toEqual(['Custom.Valor', 'Custom.Prazo'])
    expect(columns.toggle('Iniciativa', 'Custom.Valor')).toEqual(['Custom.Prazo'])
    expect(columns.selected('Beneficio')).toEqual([])
  })
})
