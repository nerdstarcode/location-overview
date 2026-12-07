import { CopyTableButton } from '../../../components/molecules/CopyTableButton/CopyTableButton'
import type { Initiative } from '../domain/models'
import { formatFieldValue } from './formatFieldValue'

export interface FieldColumn {
  referenceName: string
  name: string
}

interface InitiativeListProps {
  items: Initiative[]
  columns: FieldColumn[]
  selectedId: number | null
  onSelect: (id: number) => void
}

export function InitiativeList({ items, columns, selectedId, onSelect }: InitiativeListProps) {
  if (items.length === 0) {
    return <p className="text-sm text-[var(--text)]">Nenhuma iniciativa com esses filtros.</p>
  }
  const headers = ['ID', 'Título', 'Estado', 'Beneficios', ...columns.map((column) => column.name)]
  const rows = items.map((item) => [
    String(item.id),
    item.title,
    item.state,
    String(item.benefitIds.length),
    ...columns.map((column) => formatFieldValue(item.fields[column.referenceName], '')),
  ])

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-end">
        <CopyTableButton headers={headers} rows={rows} />
      </div>
      <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] border-collapse text-left text-sm text-[var(--text-h)]">
        <thead>
          <tr className="border-b border-[var(--border)] text-xs text-[var(--text)]">
            <th className="px-2 py-2 font-medium">ID</th>
            <th className="px-2 py-2 font-medium">Título</th>
            <th className="px-2 py-2 font-medium">Estado</th>
            <th className="px-2 py-2 font-medium">Beneficios</th>
            {columns.map((column) => (
              <th key={column.referenceName} className="px-2 py-2 font-medium">
                {column.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const selected = item.id === selectedId
            return (
              <tr
                key={item.id}
                className={`border-b border-[var(--border)] ${selected ? 'bg-[var(--bg-elevated)]' : ''}`}
              >
                <td className="px-2 py-2 tabular-nums">{item.id}</td>
                <td className="px-2 py-2">
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelect(item.id)}
                    className="text-left font-medium hover:underline"
                  >
                    {item.title || '(sem título)'}
                  </button>
                </td>
                <td className="px-2 py-2">{item.state}</td>
                <td className="px-2 py-2 tabular-nums">{item.benefitIds.length}</td>
                {columns.map((column) => (
                  <td key={column.referenceName} className="px-2 py-2">
                    {formatFieldValue(item.fields[column.referenceName])}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
      </div>
    </div>
  )
}
