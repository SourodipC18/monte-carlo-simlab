'use client'
import { useMemo, useRef, useState } from 'react'
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ReferenceLine, ReferenceArea, ResponsiveContainer } from 'recharts'
import { histogram, summary, type ChartSettings } from '@/lib/simulation'
import { ChartNoAxesColumnIncreasing, RotateCcw } from 'lucide-react'

export function formatNumber(n: number, unit = '') {
 if (!Number.isFinite(n)) return '—'
 const options = { maximumFractionDigits: 2 }
 return unit === '$' ? `${n < 0 ? '−' : ''}$${Math.abs(n).toLocaleString(undefined, options)}` : `${n.toLocaleString(undefined, options)}${unit ? ` ${unit}` : ''}`
}

export function Histogram({ values, settings, onChange, unit, selection }: { values: number[]; settings: ChartSettings; onChange: (s: ChartSettings) => void; unit: string; selection?: { min: number; max: number } | null }) {
 const bins = useMemo(() => histogram(values, settings.bins).map(bin => ({ ...bin, percent: values.length ? bin.count / values.length * 100 : 0 })), [values, settings.bins])
 const stats = useMemo(() => summary(values), [values])
 const plot = useRef<HTMLDivElement>(null)
 const [dragging, setDragging] = useState(false)
 const min = settings.xViewport?.min ?? bins[0]?.start ?? 0, max = settings.xViewport?.max ?? bins.at(-1)?.end ?? 1
 const xPercent = Math.max(0, Math.min(100, (settings.threshold - min) / (max - min) * 100))
 const percent = settings.histogramScale === 'percent'
 const move = (clientX: number) => { if (!plot.current) return; const r = plot.current.getBoundingClientRect(); const left = r.left + 55, right = r.right - 16; const ratio = Math.max(0, Math.min(1, (clientX - left) / (right - left))); onChange({ ...settings, threshold: Math.round(min + ratio * (max - min)) }) }
 return <div className="relative h-[300px] w-full sm:h-[340px]" ref={plot} onPointerMove={e => { if (dragging) move(e.clientX) }} onPointerUp={() => setDragging(false)} onPointerCancel={() => setDragging(false)}>
  <ResponsiveContainer width="100%" height="100%"><BarChart data={bins} margin={{ top: 18, right: 16, left: 2, bottom: 32 }} barCategoryGap="4%">
   {settings.showGrid !== false && <CartesianGrid vertical={false} stroke="#edf0f5"/>}
   <XAxis dataKey="mid" type="number" domain={[min, max]} allowDataOverflow tickFormatter={v => Math.abs(v) >= 10000 ? `${unit === '$' ? (v < 0 ? '−$' : '$') : ''}${(unit === '$' ? Math.abs(v) : v).toLocaleString(undefined, { notation: 'compact', maximumFractionDigits: 1 })}` : formatNumber(v, unit)} tick={{ fontSize: 10, fill: '#98a1b1' }} tickLine={false} axisLine={{ stroke: '#e8ebf2' }} label={{ value: settings.xTitle, position: 'insideBottom', offset: -18, fill: '#8b94a5', fontSize: 10 }}/>
   <YAxis tick={{ fontSize: 10, fill: '#98a1b1' }} tickFormatter={v => percent ? `${v}%` : String(v)} tickLine={false} axisLine={false} width={48} label={{ value: percent ? `${settings.yTitle} (%)` : settings.yTitle, angle: -90, position: 'insideLeft', fill: '#8b94a5', fontSize: 10 }}/>
   <Tooltip formatter={v => percent ? [`${Number(v).toFixed(2)}%`, 'Trials'] : [Number(v).toLocaleString(), 'Trials']} labelFormatter={(_, payload) => payload?.[0]?.payload ? `${formatNumber(payload[0].payload.start, unit)} to ${formatNumber(payload[0].payload.end, unit)}` : ''} contentStyle={{ border: '1px solid #e6e9f1', borderRadius: 8, fontSize: 12 }}/>
   {selection && <ReferenceArea x1={selection.min} x2={selection.max} fill="#5468d4" fillOpacity={0.14} stroke="#5468d4" strokeOpacity={0.6} />}
   <Bar dataKey={percent ? 'percent' : 'count'} fill={settings.color} fillOpacity={settings.opacity ?? 0.85} radius={[3, 3, 0, 0]} isAnimationActive={false}/>
   {settings.showThreshold && <ReferenceLine x={settings.threshold} stroke="#e69b57" strokeDasharray="5 4" strokeWidth={2}/>}
   {settings.showMedian && <ReferenceLine x={stats.median} stroke="#3446a1" strokeDasharray="3 3" strokeWidth={1.5}/>}
   {settings.annotation && <ReferenceLine x={settings.annotation.value} stroke="#5468d4" strokeDasharray="2 3" label={{ value: settings.annotation.label, position: 'insideTopRight', fill: '#3446a1', fontSize: 11 }}/>}
  </BarChart></ResponsiveContainer>
  {settings.showThreshold && settings.threshold >= min && settings.threshold <= max && <button aria-label="Drag threshold line" title="Drag threshold line; use the threshold field for precise values" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); setDragging(true) }} className="absolute top-4 h-[calc(100%-55px)] w-3 -translate-x-1/2 cursor-ew-resize bg-transparent" style={{ left: `calc(55px + (100% - 71px) * ${xPercent / 100})` }}/>}
 </div>
}

export function ChartInspector({ settings, onChange, onReset, columns = [], outputId }: { settings: ChartSettings; onChange: (s: ChartSettings) => void; onReset: () => void; columns?: { id: string; name: string }[]; outputId?: string }) {
 const set = (patch: Partial<ChartSettings>) => onChange({ ...settings, ...patch })
 const isHistogram = !settings.type || settings.type === 'histogram'
 return <div className="flex h-full flex-col">
  <div className="flex items-center justify-between border-b border-border px-5 py-5"><div><h2 className="text-[13px] font-semibold">Chart settings</h2><p className="mt-1 text-[11px] text-muted-foreground">Make this view your own</p></div><button className="icon-button" aria-label="Reset chart settings" title="Reset chart settings" onClick={onReset}><RotateCcw size={15}/></button></div>
  <div className="panel-scroll flex flex-col gap-5 overflow-y-auto px-5 py-5">
   <div><div className="mb-3 flex items-center gap-2"><ChartNoAxesColumnIncreasing size={14} className="text-primary"/><span className="tiny-label">Chart type</span></div><select aria-label="Chart type" className="field" value={settings.type || 'histogram'} onChange={e => set({ type: e.target.value as 'histogram' | 'cumulative' | 'scatter', xViewport: undefined })}><option value="histogram">Histogram</option><option value="cumulative">Cumulative distribution</option><option value="scatter">Scatter plot</option></select>
    {settings.type === 'scatter' && <div className="mt-3 flex flex-col gap-3"><label className="block text-xs text-muted-foreground">Horizontal data<select aria-label="Scatter horizontal data" className="field mt-1" value={columns.some(c => c.id === settings.xField) ? settings.xField : columns[0]?.id || ''} onChange={e => set({ xField: e.target.value, xViewport: undefined })}>{columns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label className="block text-xs text-muted-foreground">Vertical data<select aria-label="Scatter vertical data" className="field mt-1" value={columns.some(c => c.id === settings.yField) ? settings.yField : outputId || columns.at(-1)?.id || ''} onChange={e => set({ yField: e.target.value })}>{columns.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div>}
   </div>
   <div className="border-t border-border pt-5"><span className="tiny-label">Appearance</span>
    <label className="mt-3 block text-[11px] font-medium text-[#697388]">Chart title<input className="field mt-1.5" value={settings.title} onChange={e => set({ title: e.target.value })}/></label>
    <label className="mt-3 block text-[11px] font-medium text-[#697388]">Series color<div className="mt-1.5 flex items-center gap-2"><input aria-label="Series color" type="color" value={settings.color} onChange={e => set({ color: e.target.value })} className="h-8 w-10 cursor-pointer rounded border border-border bg-white p-0.5"/><span className="text-xs uppercase text-muted-foreground">{settings.color}</span></div></label>
    <label className="mt-4 block text-[11px] font-medium text-[#697388]">Series opacity ({Math.round((settings.opacity ?? 0.85) * 100)}%)<input aria-label="Series opacity" type="range" min="0.1" max="1" step="0.05" value={settings.opacity ?? 0.85} onChange={e => set({ opacity: Number(e.target.value) })} className="mt-2 w-full accent-[#5468d4]"/></label>
    {settings.type === 'cumulative' && <label className="mt-4 block text-[11px] font-medium text-[#697388]">Line width ({settings.lineWidth ?? 2})<input aria-label="Line width" type="range" min="1" max="6" step="1" value={settings.lineWidth ?? 2} onChange={e => set({ lineWidth: Number(e.target.value) })} className="mt-2 w-full accent-[#5468d4]"/></label>}
    <label className="mt-3 flex items-center gap-2 text-xs text-[#697388]"><input type="checkbox" checked={settings.showGrid !== false} onChange={e => set({ showGrid: e.target.checked })}/> Show gridlines</label>
    {isHistogram && <><label className="mt-4 block text-[11px] font-medium text-[#697388]">Number of bins ({settings.bins})<input aria-label="Number of bins" type="range" min="5" max="60" value={settings.bins} onChange={e => set({ bins: Number(e.target.value) })} className="mt-2 w-full accent-[#5468d4]"/></label><label className="mt-3 block text-[11px] font-medium text-[#697388]">Histogram vertical scale<select aria-label="Histogram vertical scale" className="field mt-1.5" value={settings.histogramScale || 'count'} onChange={e => set({ histogramScale: e.target.value as 'count' | 'percent' })}><option value="count">Trial count</option><option value="percent">Percentage of trials</option></select></label></>}
   </div>
   {settings.type !== 'scatter' && <div className="border-t border-border pt-5"><span className="tiny-label">Axes &amp; labels</span><label className="mt-3 block text-[11px] font-medium text-[#697388]">Horizontal axis<input className="field mt-1.5" value={settings.xTitle} onChange={e => set({ xTitle: e.target.value })}/></label>{isHistogram && <label className="mt-3 block text-[11px] font-medium text-[#697388]">Vertical axis<input className="field mt-1.5" value={settings.yTitle} onChange={e => set({ yTitle: e.target.value })}/></label>}</div>}
   {settings.type !== 'scatter' && <div className="border-t border-border pt-5"><span className="tiny-label">Reference lines</span>{isHistogram && <label className="mt-3 flex items-center gap-2 text-xs text-[#697388]"><input type="checkbox" checked={settings.showMedian} onChange={e => set({ showMedian: e.target.checked })} className="accent-[#5468d4]"/> Median</label>}<label className="mt-3 flex items-center gap-2 text-xs text-[#697388]"><input type="checkbox" checked={settings.showThreshold} onChange={e => set({ showThreshold: e.target.checked })} className="accent-[#5468d4]"/> Threshold</label>{settings.showThreshold && <label className="mt-3 block text-[11px] font-medium text-[#697388]">Threshold value<input className="field mt-1.5" type="number" value={settings.threshold} onChange={e => set({ threshold: Number(e.target.value) })}/></label>}</div>}
   <div className="border-t border-border pt-5"><span className="tiny-label">Annotation</span><label className="mt-3 flex items-center gap-2 text-xs text-[#697388]"><input type="checkbox" checked={!!settings.annotation} onChange={e => set({ annotation: e.target.checked ? { value: settings.threshold, label: 'Reference' } : undefined })}/> Show reference annotation</label>{settings.annotation && <div className="mt-3 flex flex-col gap-3"><label className="block text-[11px] font-medium text-[#697388]">Annotation label<input className="field mt-1.5" maxLength={80} value={settings.annotation.label} onChange={e => set({ annotation: { ...settings.annotation!, label: e.target.value } })}/></label><label className="block text-[11px] font-medium text-[#697388]">Annotation value<input className="field mt-1.5" type="number" value={settings.annotation.value} onChange={e => set({ annotation: { ...settings.annotation!, value: Number(e.target.value) } })}/></label><p className="text-xs text-muted-foreground">Anchored to the horizontal data axis.</p></div>}</div>
  </div>
 </div>
}
