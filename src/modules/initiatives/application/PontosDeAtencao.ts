import { classifyRealization, hasTarget, isBlank, realizationRatio, toNumber } from '../domain/attentionRules'
import type { BenefitRefs, FieldRef, InitiativeRefs } from '../domain/fieldResolver'
import type { Benefit, Initiative } from '../domain/models'

export type AttentionLevel = 'iniciativa' | 'benefício'

export interface AttentionItem {
  id: number
  title: string
  state: string
  /** Iniciativa dona do item (para benefícios, a que o vincula). */
  initiativeId: number
  detail: string
}

export interface AttentionRuleResult {
  id: string
  label: string
  level: AttentionLevel
  items: AttentionItem[]
  /** Nome do campo necessário que não existe no processo; quando preenchido, a regra não foi avaliada. */
  missingField: string | null
}

export interface AttentionGroup {
  id: string
  title: string
  description: string
  rules: AttentionRuleResult[]
}

export interface AttentionInput {
  /** Iniciativas já filtradas (abertas). */
  initiatives: Initiative[]
  benefits: Map<number, Benefit>
  initiativeRefs: InitiativeRefs
  benefitRefs: BenefitRefs
}

interface Pair {
  initiative: Initiative
  benefit: Benefit
}

type Requirement = [label: string, ref: FieldRef]

function missingOf(requirements: Requirement[]): string | null {
  return requirements.find(([, ref]) => ref === null)?.[0] ?? null
}

function rule(
  id: string,
  label: string,
  level: AttentionLevel,
  missingField: string | null,
  items: AttentionItem[],
): AttentionRuleResult {
  return { id, label, level, items: missingField ? [] : items, missingField }
}

// Aplica uma regra por benefício; um benefício vinculado a mais de uma iniciativa aparece uma vez.
function benefitRule(
  id: string,
  label: string,
  pairs: Pair[],
  requirements: Requirement[],
  test: (benefit: Benefit) => string | null,
): AttentionRuleResult {
  const seen = new Set<number>()
  const items: AttentionItem[] = []
  for (const { initiative, benefit } of pairs) {
    if (seen.has(benefit.id)) continue
    const detail = test(benefit)
    if (detail === null) continue
    seen.add(benefit.id)
    items.push({ id: benefit.id, title: benefit.title, state: benefit.state, initiativeId: initiative.id, detail })
  }
  return rule(id, label, 'benefício', missingOf(requirements), items)
}

/** Regras de atenção em grupos, no formato dos cards da visão executiva. Pura: recebe os dados já carregados. */
export class PontosDeAtencao {
  execute(input: AttentionInput): AttentionGroup[] {
    const { initiatives, benefits, initiativeRefs, benefitRefs } = input
    const pairs: Pair[] = []
    for (const initiative of initiatives) {
      for (const id of initiative.benefitIds) {
        const benefit = benefits.get(id)
        if (benefit) pairs.push({ initiative, benefit })
      }
    }

    const scoreReq: Requirement[] = [['Score', initiativeRefs.score]]
    const kpiReq: Requirement[] = [['KPI_Indicador', benefitRefs.kpi]]
    const metaReq: Requirement[] = [['Meta de Valor', benefitRefs.meta]]
    const medicaoReq: Requirement[] = [...metaReq, ['Valor Realizado', benefitRefs.realizado]]

    const semScore = rule(
      'sem-score',
      'Iniciativas · Sem Score',
      'iniciativa',
      missingOf(scoreReq),
      initiatives
        .filter((item) => toNumber(item.fields[initiativeRefs.score ?? '']) === null)
        .map((item) => ({ id: item.id, title: item.title, state: item.state, initiativeId: item.id, detail: 'Score não preenchido' })),
    )

    const semBeneficio = rule(
      'sem-beneficio',
      'Iniciativas · Sem benefício',
      'iniciativa',
      null,
      initiatives
        .filter((item) => item.benefitIds.length === 0)
        .map((item) => ({ id: item.id, title: item.title, state: item.state, initiativeId: item.id, detail: 'Nenhum benefício vinculado' })),
    )

    const semKpi = benefitRule('sem-kpi', 'Benefícios · Sem KPI', pairs, kpiReq, (benefit) =>
      isBlank(benefit.fields[benefitRefs.kpi ?? '']) ? 'KPI não definido' : null,
    )

    const semMeta = benefitRule('sem-meta', 'Benefícios · Sem Meta', pairs, metaReq, (benefit) =>
      hasTarget(benefit.fields[benefitRefs.meta ?? '']) ? null : 'Meta de valor não definida',
    )

    const aguardando = benefitRule(
      'aguardando-medicao',
      'Benefícios · Aguardando Medição',
      pairs,
      medicaoReq,
      (benefit) => {
        const meta = benefit.fields[benefitRefs.meta ?? '']
        const realizado = benefit.fields[benefitRefs.realizado ?? '']
        return hasTarget(meta) && isBlank(realizado) ? 'Meta definida, sem valor realizado' : null
      },
    )

    const classificadas = (levelWanted: 'baixa' | 'atencao') =>
      benefitRule(
        `realizacao-${levelWanted}`,
        levelWanted === 'baixa' ? 'Benefícios · Baixa Realização (< 50%)' : 'Benefícios · Atenção (50% a < 80%)',
        pairs,
        medicaoReq,
        (benefit) => {
          const ratio = realizationRatio(benefit.fields[benefitRefs.meta ?? ''], benefit.fields[benefitRefs.realizado ?? ''])
          if (ratio === null || classifyRealization(ratio) !== levelWanted) return null
          return `Realizado ${(ratio * 100).toFixed(1)}% da meta`
        },
      )

    return [
      {
        id: 'estrutura',
        title: 'Estrutura das iniciativas',
        description: 'Lacunas estruturais de priorização e vínculo com benefícios.',
        rules: [semScore, semBeneficio],
      },
      {
        id: 'medicao',
        title: 'Definição e medição de benefícios',
        description: 'Benefícios sem definição ou sem dado para medir valor.',
        rules: [semKpi, semMeta, aguardando],
      },
      {
        id: 'resultado',
        title: 'Benefícios com resultado abaixo do esperado',
        description: 'Benefícios medidos com resultado oficial abaixo do esperado.',
        rules: [classificadas('baixa'), classificadas('atencao')],
      },
    ]
  }
}
