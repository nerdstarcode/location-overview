import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Button } from '../../../components/atoms/Button/Button'
import { RequestState } from '../../../components/molecules/RequestState/RequestState'
import { useAzureConfig } from '../../../contexts/azure/AzureConfigContext'
import { filterInitiatives, type StateFilter } from '../domain/initiativeFilters'
import { BenefitsPanel } from './BenefitsPanel'
import { FieldsMapping } from './FieldsMapping'
import { InitiativeList, type FieldColumn } from './InitiativeList'
import { useBenefits, useInitiatives, useTypeFields, useVisibleColumns } from './hooks/useInitiativeData'
import type { WorkItemField } from '../domain/models'
import { rememberProject } from './lastProject'

type Tab = 'items' | 'fields'

const STATE_OPTIONS: { value: StateFilter; label: string }[] = [
  { value: 'active', label: 'Ativas' },
  { value: 'closed', label: 'Fechadas' },
  { value: 'all', label: 'Todas' },
]

// Colunas escolhidas viram cabeçalho com o nome do campo; sem metadado carregado, usa o reference name.
function toColumns(referenceNames: string[], fields: WorkItemField[] | undefined): FieldColumn[] {
  return referenceNames.map((referenceName) => ({
    referenceName,
    name: fields?.find((field) => field.referenceName === referenceName)?.name ?? referenceName,
  }))
}

// Visão de Iniciativas do projeto: lista à esquerda, Beneficios da selecionada à direita,
// e uma aba para mapear os campos custom dos dois tipos.
export function InitiativesPage() {
  const { projectId = '' } = useParams()
  const { config } = useAzureConfig()
  const [tab, setTab] = useState<Tab>('items')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [stateFilter, setStateFilter] = useState<StateFilter>('active')

  useEffect(() => rememberProject(projectId), [projectId])
  const initiatives = useInitiatives(projectId)
  const initiativeFields = useTypeFields(projectId, config.initiativeType)
  const benefitFields = useTypeFields(projectId, config.benefitType)
  const initiativeColumns = useVisibleColumns(projectId, config.initiativeType)
  const benefitColumns = useVisibleColumns(projectId, config.benefitType)

  const visible = useMemo(
    () => filterInitiatives(initiatives.data ?? [], { search, stateFilter }),
    [initiatives.data, search, stateFilter],
  )
  const selected = (initiatives.data ?? []).find((item) => item.id === selectedId) ?? null
  const benefits = useBenefits(projectId, selected)

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-[var(--text-h)]">Iniciativas × Beneficios</h1>
        <p className="text-sm text-[var(--text)]">
          Projeto {projectId} · tipos {config.initiativeType} e {config.benefitType}
        </p>
      </header>

      <div aria-label="Visões" className="flex gap-2">
        <Button type="button" variant="secondary" aria-pressed={tab === 'items'} onClick={() => setTab('items')}>
          Itens
        </Button>
        <Button type="button" variant="secondary" aria-pressed={tab === 'fields'} onClick={() => setTab('fields')}>
          Campos
        </Button>
      </div>

      {tab === 'items' ? (
        <RequestState
          loading={initiatives.loading}
          error={initiatives.error}
          empty={!initiatives.data || initiatives.data.length === 0}
          emptyMessage={`Nenhum item do tipo ${config.initiativeType} neste projeto.`}
          loadingMessage="Carregando iniciativas…"
          onRetry={initiatives.reload}
        >
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            <section className="flex min-w-0 flex-col gap-3 rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] p-4">
              <div className="flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1 text-sm text-[var(--text-h)]">
                  Buscar por título ou ID
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="rounded-md border border-[var(--border)] bg-transparent px-2 py-1 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm text-[var(--text-h)]">
                  Estado
                  <select
                    value={stateFilter}
                    onChange={(e) => setStateFilter(e.target.value as StateFilter)}
                    className="rounded-md border border-[var(--border)] bg-transparent px-2 py-1 text-sm"
                  >
                    {STATE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <InitiativeList
                items={visible}
                columns={toColumns(initiativeColumns.selected, initiativeFields.data)}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </section>
            <div className="min-w-0">
              <BenefitsPanel
                initiative={selected}
                benefits={benefits}
                columns={toColumns(benefitColumns.selected, benefitFields.data)}
              />
            </div>
          </div>
        </RequestState>
      ) : (
        <FieldsMapping
          initiativeType={config.initiativeType}
          benefitType={config.benefitType}
          initiativeFields={initiativeFields}
          benefitFields={benefitFields}
          initiativeColumns={initiativeColumns.selected}
          benefitColumns={benefitColumns.selected}
          onToggleInitiativeColumn={initiativeColumns.toggle}
          onToggleBenefitColumn={benefitColumns.toggle}
        />
      )}
    </div>
  )
}
