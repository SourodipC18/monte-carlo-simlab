import type { Trial } from './simulation'

export type SelectionRange = { min: number; max: number }

export function inSelection(row: Trial, field: string, selection: SelectionRange): boolean {
 const value = row[field]
 return Number.isFinite(value) && value >= selection.min && value <= selection.max
}

export function selectTrialIndexes(trials: Trial[], field: string, selection: SelectionRange): number[] {
 const indexes: number[] = []
 trials.forEach((row, index) => { if (inSelection(row, field, selection)) indexes.push(index) })
 return indexes
}
