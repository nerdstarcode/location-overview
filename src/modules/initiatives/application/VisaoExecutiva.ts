import { filterInitiatives } from '../domain/initiativeFilters'
import { resolveBenefitRefs, resolveInitiativeRefs } from '../domain/fieldResolver'
import type { Benefit, Initiative } from '../domain/models'
import type { FieldCatalogRepository, InitiativeRepository } from '../domain/ports'
import type { AttentionGroup } from './PontosDeAtencao'
import { PontosDeAtencao } from './PontosDeAtencao'
import { toNumber } from '../domain/attentionRules'

export interface ExecutiveView {
  /** Iniciativas abertas (não fechadas). */
  totalIniciativas: number
  beneficiosVinculados: number
  /** Iniciativas abertas com ao menos um benefício e Score maior que zero. */
  priorizadas: number
  /** Iniciativas distintas com ao menos um ponto de atenção (direto ou via benefício). */
  comPontoAtencao: number
  groups: AttentionGroup[]
  /** Campos que não existem no processo, para avisar na tela. */
  missingFields: string[]
}

export interface ExecutiveConfig {
  initiativeType: string
  benefitType: string
}

// Orquestra a visão executiva: carrega iniciativas, benefícios e metadados, e calcula os números.
export class VisaoExecutiva {
  repository: InitiativeRepository
  fields: FieldCatalogRepository
  attention: PontosDeAtencao
  config: ExecutiveConfig

  constructor(
    repository: InitiativeRepository,
    fields: FieldCatalogRepository,
    attention: PontosDeAtencao,
    config: ExecutiveConfig,
  ) {
    this.repository = repository
    this.fields = fields
    this.attention = attention
    this.config = config
  }

  async execute(signal?: AbortSignal): Promise<ExecutiveView> {
    const all = await this.repository.listInitiatives(signal)
    const open: Initiative[] = filterInitiatives(all, { search: '', stateFilter: 'active' })

    const benefitIds = [...new Set(open.flatMap((item) => item.benefitIds))]
    const benefitList: Benefit[] = await this.repository.listBenefits(benefitIds, signal)
    const benefits = new Map(benefitList.map((benefit) => [benefit.id, benefit]))

    const [initiativeFields, benefitFields] = await Promise.all([
      this.fields.listFields(this.config.initiativeType, signal),
      this.fields.listFields(this.config.benefitType, signal),
    ])
    const initiativeRefs = resolveInitiativeRefs(initiativeFields)
    const benefitRefs = resolveBenefitRefs(benefitFields)

    const groups = this.attention.execute({ initiatives: open, benefits, initiativeRefs, benefitRefs })

    const affected = new Set<number>()
    for (const group of groups) {
      for (const rule of group.rules) {
        for (const item of rule.items) affected.add(item.initiativeId)
      }
    }

    const missingFields = [
      ...(initiativeRefs.score === null ? [`Score (${this.config.initiativeType})`] : []),
      ...(benefitRefs.kpi === null ? [`KPI_Indicador (${this.config.benefitType})`] : []),
      ...(benefitRefs.meta === null ? [`Meta de Valor (${this.config.benefitType})`] : []),
      ...(benefitRefs.realizado === null ? [`Valor Realizado (${this.config.benefitType})`] : []),
    ]

    return {
      totalIniciativas: open.length,
      beneficiosVinculados: benefits.size,
      priorizadas: priorizadasCount(open, initiativeRefs.score),
      comPontoAtencao: affected.size,
      groups,
      missingFields,
    }
  }
}

// Priorizada: tem benefício e Score maior que zero. Sem o campo Score no processo, nenhuma é contada.
function priorizadasCount(open: Initiative[], scoreRef: string | null): number {
  if (scoreRef === null) return 0
  return open.filter((item) => item.benefitIds.length > 0 && (toNumber(item.fields[scoreRef]) ?? 0) > 0).length
}
