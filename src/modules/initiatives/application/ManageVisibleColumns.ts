import type { ColumnPreferences } from '../domain/ports'

export class ManageVisibleColumns {
  preferences: ColumnPreferences

  constructor(preferences: ColumnPreferences) {
    this.preferences = preferences
  }

  selected(typeName: string): string[] {
    return this.preferences.load(typeName)
  }

  /** Marca ou desmarca um campo como coluna e devolve a lista resultante. */
  toggle(typeName: string, referenceName: string): string[] {
    const current = this.preferences.load(typeName)
    const next = current.includes(referenceName)
      ? current.filter((name) => name !== referenceName)
      : [...current, referenceName]
    this.preferences.save(typeName, next)
    return next
  }
}
