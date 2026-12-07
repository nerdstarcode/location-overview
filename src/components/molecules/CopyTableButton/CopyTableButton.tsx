import { useState } from 'react'
import { Button } from '../../atoms/Button/Button'
import { toCsv, toJson } from '../../../lib/tableExport'

export interface CopyTableButtonProps {
  headers: string[]
  rows: string[][]
}

type Format = 'CSV' | 'JSON'
type Status = { kind: 'copied'; format: Format; count: number } | { kind: 'error' } | null

/** Copia a tabela para a área de transferência, em CSV (para o Excel) ou em JSON. */
export function CopyTableButton({ headers, rows }: CopyTableButtonProps) {
  const [status, setStatus] = useState<Status>(null)

  async function copy(format: Format) {
    const text = format === 'CSV' ? toCsv(headers, rows) : toJson(headers, rows)
    try {
      await navigator.clipboard.writeText(text)
      setStatus({ kind: 'copied', format, count: rows.length })
    } catch {
      setStatus({ kind: 'error' })
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="secondary" onClick={() => copy('CSV')} disabled={rows.length === 0}>
        Copiar CSV
      </Button>
      <Button type="button" variant="secondary" onClick={() => copy('JSON')} disabled={rows.length === 0}>
        Copiar JSON
      </Button>
      {status?.kind === 'copied' && (
        <span role="status" className="text-xs text-[var(--text-h)]">
          {status.format} copiado ({status.count} linha(s))
        </span>
      )}
      {status?.kind === 'error' && (
        <span role="alert" className="text-xs text-brand-action-danger">
          Não foi possível copiar.
        </span>
      )}
    </div>
  )
}
