'use client'

import { useMemo, useState } from 'react'
import type { ChartSettings, Run } from '@/lib/simulation'
import { dataRange, panRange, zoomRange } from '@/lib/chart-viewport'
import { formatNumber } from './histogram'

export function ChartViewport({ run, outputId, settings, onChange, filtered = false }: { run: Run; outputId: string; settings: ChartSettings; onChange: (settings: ChartSettings) => void; filtered?: boolean }) {
 const columns = [...run.model.variables, ...run.model.outputs]
 const field = settings.type === 'scatter' ? columns.find(column => column.id === settings.xField) || columns[0] : run.model.outputs.find(column => column.id === outputId) || run.model.outputs[0]
 const fullRange = useMemo(() => dataRange(run.trials.map(row => row[field.id])), [run, field.id])
 const range = settings.xViewport || fullRange
 const [minimum, setMinimum] = useState('')
 const [maximum, setMaximum] = useState('')
 const [error, setError] = useState('')
 const update = (xViewport: ChartSettings['xViewport']) => { setError(''); onChange({ ...settings, xViewport }) }
 const apply = () => {
  const min = Number(minimum), max = Number(maximum)
  if (!minimum.trim() || !maximum.trim() || !Number.isFinite(min) || !Number.isFinite(max) || min >= max || !Number.isFinite(max - min)) { setError('Enter finite bounds with the minimum less than the maximum.'); return }
  update({ min, max })
 }
 return <div className="flex flex-col gap-3 border-t border-border px-5 py-4">
  <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Chart viewport controls">
   <span className="mr-auto text-xs font-semibold">Horizontal view</span>
   <button type="button" className="soft-button" onClick={() => update(panRange(range, -0.25))}>Pan left</button>
   <button type="button" className="soft-button" onClick={() => update(zoomRange(range, 0.5))}>Zoom in</button>
   <button type="button" className="soft-button" onClick={() => update(zoomRange(range, 2))}>Zoom out</button>
   <button type="button" className="soft-button" onClick={() => update(panRange(range, 0.25))}>Pan right</button>
   <button type="button" className="soft-button" disabled={!settings.xViewport} onClick={() => update(undefined)}>Reset view</button>
  </div>
  <p className="text-xs leading-relaxed text-muted-foreground" aria-live="polite">{settings.xViewport ? `Viewing ${formatNumber(range.min, field.unit)} to ${formatNumber(range.max, field.unit)}.` : 'Showing the full horizontal range.'} Viewport only: it does not filter trials. {filtered ? 'An explicit selection filter is active.' : `Statistics and tables use all ${run.trials.length.toLocaleString()} trials.`}</p>
  <details className="text-xs text-muted-foreground"><summary className="cursor-pointer font-medium text-foreground">Set precise bounds</summary><div className="mt-3 flex flex-wrap items-end gap-2"><label className="min-w-28 flex-1">Minimum<input aria-label="Viewport minimum" type="number" className="field mt-1" value={minimum} placeholder={String(range.min)} onChange={e => setMinimum(e.target.value)} /></label><label className="min-w-28 flex-1">Maximum<input aria-label="Viewport maximum" type="number" className="field mt-1" value={maximum} placeholder={String(range.max)} onChange={e => setMaximum(e.target.value)} /></label><button type="button" className="soft-button" onClick={apply}>Apply bounds</button></div>{error && <p role="alert" className="mt-2 text-destructive">{error}</p>}</details>
 </div>
}
