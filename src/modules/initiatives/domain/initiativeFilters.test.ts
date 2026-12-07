import { describe, expect, it } from 'vitest'
import { filterInitiatives, isClosedState } from './initiativeFilters'
import type { Initiative } from './models'

const item = (id: number, title: string, state: string): Initiative => ({
  id,
  type: 'Iniciativa',
  title,
  state,
  fields: {},
  benefitIds: [],
})

const items = [item(1, 'Reduzir custo', 'Active'), item(2, 'Migrar sistema', 'Closed'), item(3, 'Expansão', 'Removed')]

describe('isClosedState', () => {
  it('reconhece estados fechados ignorando caixa e espaços', () => {
    expect(isClosedState(' closed ')).toBe(true)
    expect(isClosedState('Concluído')).toBe(true)
    expect(isClosedState('Active')).toBe(false)
  })
})

describe('filterInitiatives', () => {
  it('por padrão mostra só as ativas', () => {
    expect(filterInitiatives(items, { search: '', stateFilter: 'active' }).map((i) => i.id)).toEqual([1])
  })

  it('mostra só as fechadas quando pedido', () => {
    expect(filterInitiatives(items, { search: '', stateFilter: 'closed' }).map((i) => i.id)).toEqual([2, 3])
  })

  it('mostra todas com o filtro "all"', () => {
    expect(filterInitiatives(items, { search: '', stateFilter: 'all' })).toHaveLength(3)
  })

  it('busca por parte do título, sem diferenciar caixa', () => {
    expect(filterInitiatives(items, { search: 'CUSTO', stateFilter: 'all' }).map((i) => i.id)).toEqual([1])
  })

  it('busca pelo id', () => {
    expect(filterInitiatives(items, { search: '3', stateFilter: 'all' }).map((i) => i.id)).toEqual([3])
  })
})
