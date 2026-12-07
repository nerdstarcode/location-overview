// Montagem dos caminhos e das consultas WIQL da API do Azure DevOps (só strings, sem fetch).

const seg = encodeURIComponent

/** Relação de hierarquia: no item pai aponta para os filhos. */
export const HIERARCHY_FORWARD = 'System.LinkTypes.Hierarchy-Forward'

export function escapeWiql(value: string): string {
  return value.replace(/'/g, "''")
}

export function witPath(project: string): string {
  return `${seg(project)}/_apis/wit`
}

export function wiqlPath(project: string): string {
  return `${witPath(project)}/wiql`
}

export function workItemsBatchPath(project: string): string {
  return `${witPath(project)}/workitemsbatch`
}

export function workItemTypeFieldsPath(project: string, typeName: string): string {
  return `${witPath(project)}/workitemtypes/${seg(typeName)}/fields`
}

export function workItemsOfTypeWiql(typeName: string): string {
  return `SELECT [System.Id] FROM WorkItems WHERE [System.TeamProject] = @project AND [System.WorkItemType] = '${escapeWiql(typeName)}' ORDER BY [System.Id]`
}
