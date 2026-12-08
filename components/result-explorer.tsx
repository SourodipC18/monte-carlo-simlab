'use client'
import { useMemo, useState } from 'react'
import { percentile } from '@/lib/simulation'
import { formatNumber } from './histogram'

export function ResultExplorer({ values, unit }: { values: number[]; unit: string }) {
 const [mode, setMode] = useState<'below' | 'above' | 'between'>('below')
 const [first, setFirst] = useState('0')
 const [second, setSecond] = useState('100')
 const [percent, setPercent] = useState('50')
 const sorted = useMemo(() => [...values].sort((a, b) => a - b), [values])
 const a = Number(first), b = Number(second), p = Number(percent)
 const valid = first.trim() !== '' && Number.isFinite(a) && (mode !== 'between' || (second.trim() !== '' && Number.isFinite(b) && a <= b))
 const count = valid ? values.filter(v => mode === 'below' ? v < a : mode === 'above' ? v > a : v >= a && v <= b).length : 0
 const percentileValid = percent.trim() !== '' && Number.isFinite(p) && p >= 0 && p <= 100
 return <section className="mt-4 rounded-xl border border-border bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-sm font-semibold">Explore your outcomes</h2><p className="mt-1 text-xs text-muted-foreground">Ask questions of the completed run without rerunning it.</p></div><span className="text-[10px] text-muted-foreground">{values.length.toLocaleString()} trials</span></div><div className="mt-4 grid gap-5 md:grid-cols-2"><div><h3 className="text-xs font-semibold">Probability</h3><div className="mt-2 flex flex-wrap items-end gap-2"><label className="text-[10px] text-muted-foreground">Condition<select className="field mt-1" value={mode} onChange={e => setMode(e.target.value as typeof mode)}><option value="below">Below</option><option value="above">Above</option><option value="between">Between</option></select></label><label className="text-[10px] text-muted-foreground">{mode === 'between' ? 'Lower bound' : 'Target'}<input className="field mt-1 w-28" type="number" value={first} onChange={e => setFirst(e.target.value)}/></label>{mode === 'between' && <label className="text-[10px] text-muted-foreground">Upper bound<input className="field mt-1 w-28" type="number" value={second} onChange={e => setSecond(e.target.value)}/></label>}</div><p className="mt-2 text-xs font-semibold">{valid ? `${count.toLocaleString()} of ${values.length.toLocaleString()} trials (${(100 * count / values.length).toFixed(1)}%)` : 'Enter valid bounds.'}</p><p className="mt-1 text-[10px] text-muted-foreground">{mode === 'below' ? 'Strictly less than the target.' : mode === 'above' ? 'Strictly greater than the target.' : 'Both endpoints are included.'}</p></div><div><h3 className="text-xs font-semibold">Percentile</h3><label className="mt-2 block text-[10px] text-muted-foreground">Percentile from 0 to 100<input className="field mt-1 w-28" type="number" min="0" max="100" value={percent} onChange={e => setPercent(e.target.value)}/></label><p className="mt-2 text-xs font-semibold">{percentileValid ? formatNumber(percentile(sorted, p / 100), unit) : 'Enter a percentile from 0 to 100.'}</p><p className="mt-1 text-[10px] text-muted-foreground">Linear interpolation between ordered trials.</p></div></div></section>
}
