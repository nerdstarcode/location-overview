// Exporta uma tabela (cabeçalho + linhas de texto) em CSV ou JSON.

// ';' é o separador que o Excel em português espera ao abrir um CSV.
export const CSV_SEPARATOR = ';'

function escapeCell(value: string, separator: string): string {
  const needsQuotes = value.includes(separator) || /["\r\n]/.test(value)
  return needsQuotes ? `"${value.replace(/"/g, '""')}"` : value
}

export function toCsv(headers: string[], rows: string[][], separator: string = CSV_SEPARATOR): string {
  return [headers, ...rows].map((row) => row.map((cell) => escapeCell(cell, separator)).join(separator)).join('\r\n')
}

/** Array de objetos, uma chave por coluna do cabeçalho. */
export function toJson(headers: string[], rows: string[][]): string {
  const records = rows.map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ''])))
  return JSON.stringify(records, null, 2)
}
