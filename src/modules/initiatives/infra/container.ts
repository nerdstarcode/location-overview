import type { AzureConfig } from '../../../lib/azure/azureConfigStorage'
import { ListBenefitsOfInitiative } from '../application/ListBenefitsOfInitiative'
import { ListInitiatives } from '../application/ListInitiatives'
import { ListTypeFields } from '../application/ListTypeFields'
import { ManageVisibleColumns } from '../application/ManageVisibleColumns'
import { PontosDeAtencao } from '../application/PontosDeAtencao'
import { VisaoExecutiva } from '../application/VisaoExecutiva'
import { AzureFieldCatalogRepository } from './AzureFieldCatalogRepository'
import { AzureInitiativeRepository } from './AzureInitiativeRepository'
import { LocalColumnPreferences } from './LocalColumnPreferences'

export interface InitiativesModule {
  listInitiatives: ListInitiatives
  listBenefits: ListBenefitsOfInitiative
  listTypeFields: ListTypeFields
  columns: ManageVisibleColumns
  executive: VisaoExecutiva
}

/** Ponto de composição: liga os casos de uso às implementações do Azure DevOps e ao localStorage. */
export function createInitiativesModule(config: AzureConfig, project: string): InitiativesModule {
  const initiatives = new AzureInitiativeRepository(config, project, config.initiativeType, config.benefitType)
  const fields = new AzureFieldCatalogRepository(config, project)
  return {
    listInitiatives: new ListInitiatives(initiatives),
    listBenefits: new ListBenefitsOfInitiative(initiatives),
    listTypeFields: new ListTypeFields(fields),
    columns: new ManageVisibleColumns(new LocalColumnPreferences()),
    executive: new VisaoExecutiva(initiatives, fields, new PontosDeAtencao(), {
      initiativeType: config.initiativeType,
      benefitType: config.benefitType,
    }),
  }
}
