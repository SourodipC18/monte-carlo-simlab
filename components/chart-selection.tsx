'use client'

import { useState } from 'react'
import { formatNumber } from './histogram'

export type ChartSelection = { min: number; max: number }

export function ChartSelectionControls({ fieldName, unit, selection, count, total, filtered, onSelect, onClear, onFilter }: { fieldName: string; unit: string; selection: ChartSelection | null; count: number; total: number; filtered: boolean; onSelect: (selection: ChartSelection) => void; onClear: () => void; onFilter: () => void }) {
 const [minimum, setMinimum] = useState('')
 const [maximum, setMaximum] = useState('')
 const [error, setError] = useState('')
 const select = () => {
  const min = Number(minimum), max = Number(maximum)
  if (!minimum.trim() || !maximum.trim() || !Number.isFinite(min) || !Number.isFinite(max) || min > max) { setError('Enter finite bounds with the lower bound no greater than the upper bound.'); return }
  setError(''); onSelect({ min, max })
 }
 return <details className="border-t border-border px-5 py-4 text-xs">
  <summary className="cursor-pointer font-semibold">Select a range of trials</summary>
  <p className="mt-2 leading-relaxed text-muted-foreground">Select on {fieldName}; both endpoints are included. The selection is separate from the chart viewport.</p>
  <div className="mt-3 flex flex-wrap items-end gap-2">
   <label className="min-w-28 flex-1 text-muted-foreground">Lower bound<input aria-label="Selection lower bound" type="number" className="field mt-1" value={minimum} onChange={e => setMinimum(e.target.value)} /></label>
   <label className="min-w-28 flex-1 text-muted-foreground">Upper bound<input aria-label="Selection upper bound" type="number" className="field mt-1" value={maximum} onChange={e => setMaximum(e.target.value)} /></label>
   <button type="button" className="soft-button" onClick={select}>Select range</button>
   {selection && <button type="button" className="soft-button" onClick={() => { setError(''); onClear() }}>Clear selection</button>}
  </div>
  {error && <p role="alert" className="mt-2 text-destructive">{error}</p>}
  {selection && <div className="mt-3 flex flex-wrap items-center gap-3" aria-live="polite"><p className="leading-relaxed text-muted-foreground"><strong className="text-foreground">{count.toLocaleString()} of {total.toLocaleString()} trials</strong> selected from {formatNumber(selection.min, unit)} to {formatNumber(selection.max, unit)} (inclusive). {filtered ? 'Statistics and chart use only this selection.' : 'Statistics and chart use all trials.'}</p><button type="button" className="soft-button" disabled={!filtered && count === 0} onClick={onFilter}>{filtered ? 'Clear filter' : 'Apply selection as filter'}</button>{count === 0 && <span className="text-muted-foreground">Select at least one trial to apply a filter.</span>}</div>}
 </details>
}
