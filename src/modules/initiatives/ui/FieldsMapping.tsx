import { useState } from 'react'
import { ChartCard } from '../../../components/molecules/ChartCard/ChartCard'
import { CopyTableButton } from '../../../components/molecules/CopyTableButton/CopyTableButton'
import { RequestState } from '../../../components/molecules/RequestState/RequestState'
import type { AzureRequestState } from '../../../hooks/azure/useAzureRequest'
import { selectFieldsForDisplay } from '../domain/fieldClassification'
import type { WorkItemField } from '../domain/models'

interface FieldsMappingProps {
  initiativeType: string
  benefitType: string
  initiativeFields: AzureRequestState<WorkItemField[]>
  benefitFields: AzureRequestState<WorkItemField[]>
  initiativeColumns: string[]
  benefitColumns: string[]
  onToggleInitiativeColumn: (referenceName: string) => void
  onToggleBenefitColumn: (referenceName: string) => void
}

export function FieldsMapping(props: FieldsMappingProps) {
  const [showAll, setShowAll] = useState(false)
  return (
    <div className="flex flex-col gap-4">
      <label className="flex items-center gap-2 text-sm text-[var(--text-h)]">
        <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
        Mostrar todos os campos (inclusive os padrão do Azure DevOps)
      </label>
      <FieldSection
        title={`Iniciativa (${props.initiativeType})`}
        fields={props.initiativeFields}
        showAll={showAll}
        selected={props.initiativeColumns}
        onToggle={props.onToggleInitiativeColumn}
      />
      <FieldSection
        title={`Beneficio (${props.benefitType})`}
        fields={props.benefitFields}
        showAll={showAll}
        selected={props.benefitColumns}
        onToggle={props.onToggleBenefitColumn}
      />
    </div>
  )
}

interface FieldSectionProps {
  title: string
  fields: AzureRequestState<WorkItemField[]>
  showAll: boolean
  selected: string[]
  onToggle: (referenceName: string) => void
}

function FieldSection({ title, fields, showAll, selected, onToggle }: FieldSectionProps) {
  const visible = selectFieldsForDisplay(fields.data ?? [], showAll)
  return (
    <ChartCard
      title={title}
      description="Marque os campos que devem aparecer como colunas na lista. A escolha fica salva neste navegador."
      actions={
        <CopyTableButton
          headers={['Mostrar como coluna', 'Nome', 'Reference name', 'Tipo', 'Obrigatório', 'Valores permitidos']}
          rows={visible.map((field) => [
            selected.includes(field.referenceName) ? 'Sim' : 'Não',
            field.name,
            field.referenceName,
            field.type,
            field.required ? 'Sim' : 'Não',
            field.allowedValues.join(', '),
          ])}
        />
      }
    >
      <RequestState
        loading={fields.loading}
        error={fields.error}
        empty={visible.length === 0}
        emptyMessage="Nenhum campo customizado neste tipo."
        loadingMessage="Carregando campos…"
        onRetry={fields.reload}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm text-[var(--text-h)]">
            <thead>
              <tr className="border-b border-[var(--border)] text-xs text-[var(--text)]">
                <th className="px-2 py-2 font-medium">Coluna</th>
                <th className="px-2 py-2 font-medium">Nome</th>
                <th className="px-2 py-2 font-medium">Reference name</th>
                <th className="px-2 py-2 font-medium">Tipo</th>
                <th className="px-2 py-2 font-medium">Obrigatório</th>
                <th className="px-2 py-2 font-medium">Valores permitidos</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((field) => (
                <tr key={field.referenceName} className="border-b border-[var(--border)]">
                  <td className="px-2 py-2">
                    <input
                      type="checkbox"
                      aria-label={`Mostrar ${field.name} como coluna`}
                      checked={selected.includes(field.referenceName)}
                      onChange={() => onToggle(field.referenceName)}
                    />
                  </td>
                  <td className="px-2 py-2">{field.name}</td>
                  <td className="px-2 py-2 font-mono text-xs">{field.referenceName}</td>
                  <td className="px-2 py-2">{field.type}</td>
                  <td className="px-2 py-2">{field.required ? 'Sim' : 'Não'}</td>
                  <td className="px-2 py-2 text-xs">
                    {field.allowedValues.length > 0 ? field.allowedValues.slice(0, 6).join(', ') + (field.allowedValues.length > 6 ? '…' : '') : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </RequestState>
    </ChartCard>
  )
}
