import { UI_STATE_PREFIX, readRaw, writeRaw } from '../../../lib/localStore'

const LAST_PROJECT_KEY = `${UI_STATE_PREFIX}azure:visoes:projeto`

/** Grava o projeto da visão aberta; o seletor abre direto nele na próxima vez. */
export function rememberProject(projectId: string): void {
  writeRaw(LAST_PROJECT_KEY, projectId)
}

export function readLastProject(): string | null {
  return readRaw(LAST_PROJECT_KEY)
}
