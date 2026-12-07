import { useCallback, useMemo, useState } from 'react'
import { useAzureConfig } from '../../../../contexts/azure/AzureConfigContext'
import { useAzureRequest, type AzureRequestState } from '../../../../hooks/azure/useAzureRequest'
import type { Benefit, Initiative, WorkItemField } from '../../domain/models'
import { createInitiativesModule } from '../../infra/container'

// Cada hook é um ponto de entrada da tela: monta o módulo (composição) e delega ao caso de uso.

export function useInitiatives(projectId: string): AzureRequestState<Initiative[]> {
  const { config } = useAzureConfig()
  return useAzureRequest<Initiative[]>({
    key: ['initiatives', projectId, config.initiativeType, config.benefitType].join('|'),
    fetch: (cfg, signal) => createInitiativesModule(cfg, projectId).listInitiatives.execute(signal),
  })
}

export function useBenefits(projectId: string, initiative: Initiative | null): AzureRequestState<Benefit[]> {
  const { config } = useAzureConfig()
  return useAzureRequest<Benefit[]>(
    initiative
      ? {
          key: ['benefits', projectId, initiative.id, initiative.benefitIds.join(','), config.benefitType].join('|'),
          fetch: (cfg, signal) => createInitiativesModule(cfg, projectId).listBenefits.execute(initiative, signal),
        }
      : null,
  )
}

export function useTypeFields(projectId: string, typeName: string): AzureRequestState<WorkItemField[]> {
  return useAzureRequest<WorkItemField[]>({
    key: ['fields', projectId, typeName].join('|'),
    fetch: (cfg, signal) => createInitiativesModule(cfg, projectId).listTypeFields.execute(typeName, signal),
  })
}

/** Colunas escolhidas para um tipo, salvas no localStorage. */
export function useVisibleColumns(projectId: string, typeName: string) {
  const { config } = useAzureConfig()
  const manager = useMemo(() => createInitiativesModule(config, projectId).columns, [config, projectId])
  // Só re-renderiza ao alternar; a leitura vem sempre do armazenamento.
  const [, setVersion] = useState(0)
  const selected = manager.selected(typeName)
  const toggle = useCallback(
    (referenceName: string) => {
      manager.toggle(typeName, referenceName)
      setVersion((v) => v + 1)
    },
    [manager, typeName],
  )
  return { selected, toggle }
}
