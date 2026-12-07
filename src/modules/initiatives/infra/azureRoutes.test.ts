import { describe, expect, it } from 'vitest'
import { escapeWiql, wiqlPath, workItemTypeFieldsPath, workItemsOfTypeWiql } from './azureRoutes'

describe('escapeWiql', () => {
  it('duplica aspas simples para não quebrar a consulta', () => {
    expect(escapeWiql("Beneficio d'Ouro")).toBe("Beneficio d''Ouro")
  })
})

describe('workItemsOfTypeWiql', () => {
  it('filtra pelo projeto atual e pelo tipo informado', () => {
    expect(workItemsOfTypeWiql('Iniciativa')).toBe(
      "SELECT [System.Id] FROM WorkItems WHERE [System.TeamProject] = @project AND [System.WorkItemType] = 'Iniciativa' ORDER BY [System.Id]",
    )
  })
})

describe('caminhos da API', () => {
  it('codifica o nome do projeto com espaços', () => {
    expect(wiqlPath('Meu Projeto')).toBe('Meu%20Projeto/_apis/wit/wiql')
  })

  it('monta o caminho de campos do tipo', () => {
    expect(workItemTypeFieldsPath('Proj', 'Beneficio')).toBe('Proj/_apis/wit/workitemtypes/Benef%C3%ADcio/fields')
  })
})
