import type { WorkItemField } from './models'

// Campos padrão do Azure DevOps usam estes prefixos; o resto é customizado da organização.
const SYSTEM_PREFIXES = ['System.', 'Microsoft.VSTS.']

export function isCustomReferenceName(referenceName: string): boolean {
  return !SYSTEM_PREFIXES.some((prefix) => referenceName.startsWith(prefix))
}

/** Campos a mostrar no mapeamento: só os customizados, a menos que `showAll` seja verdadeiro. */
export function selectFieldsForDisplay(fields: WorkItemField[], showAll: boolean): WorkItemField[] {
  return showAll ? fields : fields.filter((field) => field.isCustom)
}
