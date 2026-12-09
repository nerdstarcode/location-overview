import { useAzureConfig } from '../../../../contexts/azure/AzureConfigContext'
import { useAzureRequest, type AzureRequestState } from '../../../../hooks/azure/useAzureRequest'
import type { ExecutiveView } from '../../application/VisaoExecutiva'
import { createInitiativesModule } from '../../infra/container'

export function useExecutiveView(projectId: string): AzureRequestState<ExecutiveView> {
  const { config } = useAzureConfig()
  return useAzureRequest<ExecutiveView>({
    key: ['executive', projectId, config.initiativeType, config.benefitType].join('|'),
    fetch: (cfg, signal) => createInitiativesModule(cfg, projectId).executive.execute(signal),
  })
}
