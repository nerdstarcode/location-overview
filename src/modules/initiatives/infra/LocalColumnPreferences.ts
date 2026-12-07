import { UI_STATE_PREFIX, readJson, writeJson } from '../../../lib/localStore'
import type { ColumnPreferences } from '../domain/ports'

const KEY_PREFIX = `${UI_STATE_PREFIX}initiatives:columns:`

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

export class LocalColumnPreferences implements ColumnPreferences {
  load(typeName: string): string[] {
    return readJson<string[]>(KEY_PREFIX + typeName, [], isStringArray)
  }

  save(typeName: string, referenceNames: string[]): void {
    writeJson(KEY_PREFIX + typeName, referenceNames)
  }
}
