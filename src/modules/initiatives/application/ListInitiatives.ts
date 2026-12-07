import type { Initiative } from '../domain/models'
import type { InitiativeRepository } from '../domain/ports'

export class ListInitiatives {
  repository: InitiativeRepository

  constructor(repository: InitiativeRepository) {
    this.repository = repository
  }

  execute(signal?: AbortSignal): Promise<Initiative[]> {
    return this.repository.listInitiatives(signal)
  }
}
