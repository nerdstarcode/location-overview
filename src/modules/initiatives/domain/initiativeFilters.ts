import type { Initiative } from './models'

export type StateFilter = 'active' | 'closed' | 'all'

// Estados que indicam item encerrado nos processos padrão e customizados em português.
const CLOSED_STATES = ['closed', 'removed', 'done', 'completed', 'cancelled', 'canceled', 'fechado', 'removido', 'concluído', 'concluido', 'cancelado']

export function isClosedState(state: string): boolean {
  return CLOSED_STATES.includes(state.trim().toLowerCase())
}

export interface InitiativeFilter {
  /** Busca por parte do título ou pelo id. */
  search: string
  stateFilter: StateFilter
}

export function filterInitiatives(items: Initiative[], filter: InitiativeFilter): Initiative[] {
  const term = filter.search.trim().toLowerCase()
  return items.filter((item) => {
    const closed = isClosedState(item.state)
    if (filter.stateFilter === 'active' && closed) return false
    if (filter.stateFilter === 'closed' && !closed) return false
    if (term && !item.title.toLowerCase().includes(term) && !String(item.id).includes(term)) return false
    return true
  })
}
