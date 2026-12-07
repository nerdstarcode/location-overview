const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T/

/** Texto para mostrar o valor cru de um campo do Azure DevOps. `emptyText` é o que aparece quando não há valor. */
export function formatFieldValue(value: unknown, emptyText = '—'): string {
  if (value === null || value === undefined || value === '') return emptyText
  if (typeof value === 'string') {
    if (ISO_DATE_TIME.test(value)) return new Date(value).toLocaleDateString('pt-BR')
    return value
  }
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (typeof value === 'object' && 'displayName' in value && typeof value.displayName === 'string') return value.displayName
  return String(value)
}
