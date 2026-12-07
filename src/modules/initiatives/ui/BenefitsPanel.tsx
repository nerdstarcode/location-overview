import type { AzureRequestState } from '../../../hooks/azure/useAzureRequest'
import { ChartCard } from '../../../components/molecules/ChartCard/ChartCard'
import { CopyTableButton } from '../../../components/molecules/CopyTableButton/CopyTableButton'
import { RequestState } from '../../../components/molecules/RequestState/RequestState'
import type { Benefit, Initiative } from '../domain/models'
import type { FieldColumn } from './InitiativeList'
import { formatFieldValue } from './formatFieldValue'

interface BenefitsPanelProps {
  initiative: Initiative | null
  benefits: AzureRequestState<Benefit[]>
  columns: FieldColumn[]
}

export function BenefitsPanel({ initiative, benefits, columns }: BenefitsPanelProps) {
  if (!initiative) {
    return (
      <ChartCard title="Beneficios" description="Selecione uma iniciativa para ver os Beneficios vinculados a ela.">
        <p className="text-sm text-[var(--text)]">Nenhuma iniciativa selecionada.</p>
      </ChartCard>
    )
  }

  return (
    <ChartCard
      title={`Beneficios de #${initiative.id}`}
      description={initiative.title}
      actions={
        <CopyTableButton
          headers={['ID', 'Título', 'Estado', ...columns.map((column) => column.name)]}
          rows={(benefits.data ?? []).map((benefit) => [
            String(benefit.id),
            benefit.title,
            benefit.state,
            ...columns.map((column) => formatFieldValue(benefit.fields[column.referenceName], '')),
          ])}
        />
      }
    >
      <RequestState
        loading={benefits.loading}
        error={benefits.error}
        empty={!benefits.data || benefits.data.length === 0}
        emptyMessage="Nenhum Beneficio vinculado a esta iniciativa."
        loadingMessage="Carregando Beneficios…"
        onRetry={benefits.reload}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[24rem] border-collapse text-left text-sm text-[var(--text-h)]">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs text-[var(--text)]">
                <th className="px-2 py-2 font-medium">ID</th>
                <th className="px-2 py-2 font-medium">Título</th>
                <th className="px-2 py-2 font-medium">Estado</th>
                {columns.map((column) => (
                  <th key={column.referenceName} className="px-2 py-2 font-medium">
                    {column.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(benefits.data ?? []).map((benefit) => (
                <tr key={benefit.id} className="border-b border-[var(--border)]">
                  <td className="px-2 py-2 tabular-nums">{benefit.id}</td>
                  <td className="px-2 py-2">{benefit.title || '(sem título)'}</td>
                  <td className="px-2 py-2">{benefit.state}</td>
                  {columns.map((column) => (
                    <td key={column.referenceName} className="px-2 py-2">
                      {formatFieldValue(benefit.fields[column.referenceName])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RequestState>
    </ChartCard>
  )
}
