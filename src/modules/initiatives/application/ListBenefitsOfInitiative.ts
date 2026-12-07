import type { Benefit, Initiative } from '../domain/models'
import type { InitiativeRepository } from '../domain/ports'

export class ListBenefitsOfInitiative {
  repository: InitiativeRepository

  constructor(repository: InitiativeRepository) {
    this.repository = repository
  }

  async execute(initiative: Initiative, signal?: AbortSignal): Promise<Benefit[]> {
    if (initiative.benefitIds.length === 0) return []
    return this.repository.listBenefits(initiative.benefitIds, signal)
  }
}
