'use client'

import { useMemo } from 'react'
import { CartesianGrid, Line, LineChart, ReferenceLine, ReferenceArea, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts'
import { type ChartSettings, type Run } from '@/lib/simulation'
import { formatNumber } from './histogram'
import { cumulativeData } from '@/lib/graph-data'

const MAX_POINTS = 2000

function samplePoints<T>(points: T[], limit = MAX_POINTS): T[] {
 if (points.length <= limit) return points
 return Array.from({ length: limit }, (_, i) => points[Math.floor(i * (points.length - 1) / (limit - 1))])
}

export function GraphView({ run, outputId, settings, selection }: { run: Run; outputId: string; settings: ChartSettings; selection?: { min: number; max: number } | null }) {
 const columns = [...run.model.variables, ...run.model.outputs]
 const output = run.model.outputs.find(column => column.id === outputId) || run.model.outputs[0]
 const xColumn = columns.find(column => column.id === settings.xField) || columns[0]
 const yColumn = columns.find(column => column.id === settings.yField) || output
 const cumulative = useMemo(() => cumulativeData(run.trials.map(row => row[output.id])), [run, output.id])
 const cdfPoints = useMemo(() => samplePoints(cumulative), [cumulative])
 const scatterPoints = useMemo(() => samplePoints(run.trials.map((row, index) => ({ x: row[xColumn.id], y: row[yColumn.id], trial: index + 1 }))), [run, xColumn.id, yColumn.id])
 const count = run.trials.reduce((sum, row) => sum + (row[output.id] <= settings.threshold ? 1 : 0), 0)
 const tick = { fontSize: 10, fill: '#788196' }
 if (settings.type === 'cumulative') return <div>
  <div className="h-[300px] w-full sm:h-[340px]" role="img" aria-label={`Cumulative distribution for ${output.name}. The chart data table provides exact values.`}>
   <ResponsiveContainer width="100%" height="100%"><LineChart data={cdfPoints} margin={{ top: 18, right: 20, left: 4, bottom: 32 }}>
    {settings.showGrid !== false && <CartesianGrid vertical={false} stroke="#edf0f5"/>}<XAxis dataKey="value" type="number" domain={settings.xViewport ? [settings.xViewport.min, settings.xViewport.max] : ['dataMin', 'dataMax']} allowDataOverflow tickFormatter={value => formatNumber(value, output.unit)} tick={tick} tickLine={false} label={{ value: settings.xTitle, position: 'insideBottom', offset: -18, fontSize: 10, fill: '#788196' }}/><YAxis domain={[0,100]} tickFormatter={value => `${value}%`} tick={tick} tickLine={false} width={48} label={{ value: 'Trials at or below (%)', angle: -90, position: 'insideLeft', fontSize: 10, fill: '#788196' }}/><Tooltip labelFormatter={value => formatNumber(Number(value), output.unit)} formatter={value => [`${Number(value).toFixed(2)}%`, 'At or below']} contentStyle={{ fontSize: 12 }}/>{selection && <ReferenceArea x1={selection.min} x2={selection.max} fill="#5468d4" fillOpacity={0.14} stroke="#5468d4" strokeOpacity={0.6} />}<Line type="stepAfter" dataKey="percent" stroke={settings.color} strokeOpacity={settings.opacity ?? 0.85} strokeWidth={settings.lineWidth ?? 2} dot={false} isAnimationActive={false}/>{settings.showThreshold && <ReferenceLine x={settings.threshold} stroke="#e69b57" strokeDasharray="5 4"/>}{settings.annotation && <ReferenceLine x={settings.annotation.value} stroke="#5468d4" strokeDasharray="2 3" label={{value:settings.annotation.label,position:'insideTopRight',fill:'#3446a1',fontSize:11}}/>}
   </LineChart></ResponsiveContainer>
  </div>
  <p className="px-5 pb-3 text-xs text-muted-foreground"><strong className="text-foreground">{(count / run.trials.length * 100).toFixed(2)}%</strong> ({count.toLocaleString()} of {run.trials.length.toLocaleString()} trials) are at or below {formatNumber(settings.threshold, output.unit)}. {cumulative.length > MAX_POINTS && 'The line is sampled for display; the readout uses all trials.'}</p>
 </div>
 return <div>
  <div className="h-[300px] w-full sm:h-[340px]" role="img" aria-label={`Scatter plot of ${xColumn.name} against ${yColumn.name}. The chart data table contains trial values.`}>
   <ResponsiveContainer width="100%" height="100%"><ScatterChart margin={{ top: 18, right: 20, left: 4, bottom: 32 }}>
    {settings.showGrid !== false && <CartesianGrid stroke="#edf0f5"/>}<XAxis dataKey="x" type="number" name={xColumn.name} domain={settings.xViewport ? [settings.xViewport.min, settings.xViewport.max] : ['auto','auto']} allowDataOverflow tickFormatter={value => formatNumber(value, xColumn.unit)} tick={tick} tickLine={false} label={{ value: xColumn.name, position: 'insideBottom', offset: -18, fontSize: 10, fill: '#788196' }}/><YAxis dataKey="y" type="number" name={yColumn.name} domain={['auto','auto']} tickFormatter={value => formatNumber(value, yColumn.unit)} tick={tick} tickLine={false} width={60} label={{ value: yColumn.name, angle: -90, position: 'insideLeft', fontSize: 10, fill: '#788196' }}/><Tooltip cursor={{ strokeDasharray: '3 3' }} formatter={(value, name) => [Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 }), name]} contentStyle={{ fontSize: 12 }}/>{selection && <ReferenceArea x1={selection.min} x2={selection.max} fill="#5468d4" fillOpacity={0.14} stroke="#5468d4" strokeOpacity={0.6} />}<Scatter data={scatterPoints} fill={settings.color} fillOpacity={settings.opacity ?? 0.85} isAnimationActive={false}/>{settings.annotation && <ReferenceLine x={settings.annotation.value} stroke="#5468d4" strokeDasharray="2 3" label={{value:settings.annotation.label,position:'insideTopRight',fill:'#3446a1',fontSize:11}}/>}
   </ScatterChart></ResponsiveContainer>
  </div>
  <p className="px-5 pb-3 text-xs text-muted-foreground">Showing {scatterPoints.length.toLocaleString()} {scatterPoints.length === run.trials.length ? 'trials' : `evenly spaced trials of ${run.trials.length.toLocaleString()}`} from the same run. The trial table reflects active filters; CSV contains the complete run.</p>
 </div>
}

export function GraphDataTable({ run, outputId, settings, trialIndexes }: { run: Run; outputId: string; settings: ChartSettings; trialIndexes?: number[] }) {
 const columns = [...run.model.variables, ...run.model.outputs]
 const output = run.model.outputs.find(column => column.id === outputId) || run.model.outputs[0]
 const xColumn = columns.find(column => column.id === settings.xField) || columns[0]
 const yColumn = columns.find(column => column.id === settings.yField) || output
 const cumulative = useMemo(() => cumulativeData(run.trials.map(row => row[output.id])), [run, output.id])
 if (settings.type === 'cumulative') return <div className="max-h-64 overflow-auto p-4"><table className="w-full text-xs"><thead><tr><th className="p-2">Value</th><th className="p-2">Trials at or below</th><th className="p-2">Cumulative percentage</th></tr></thead><tbody>{cumulative.slice(0,100).map(row => <tr className="border-t border-border" key={row.value}><td className="p-2">{formatNumber(row.value, output.unit)}</td><td className="p-2">{row.count.toLocaleString()}</td><td className="p-2">{row.percent.toFixed(2)}%</td></tr>)}</tbody></table><p className="mt-2 text-xs text-muted-foreground">Showing the first 100 distinct values. Percentages include trials equal to the value.</p></div>
 return <div className="max-h-64 overflow-auto p-4"><table className="w-full text-xs"><thead><tr><th className="p-2">Trial</th><th className="p-2">{xColumn.name}</th><th className="p-2">{yColumn.name}</th></tr></thead><tbody>{run.trials.slice(0,100).map((row,index) => <tr className="border-t border-border" key={index}><td className="p-2">#{(trialIndexes?.[index] ?? index) + 1}</td><td className="p-2">{formatNumber(row[xColumn.id], xColumn.unit)}</td><td className="p-2">{formatNumber(row[yColumn.id], yColumn.unit)}</td></tr>)}</tbody></table><p className="mt-2 text-xs text-muted-foreground">Showing the first 100 trials. Export CSV for all rows.</p></div>
}
