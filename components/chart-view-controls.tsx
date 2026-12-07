'use client'

import { useState } from 'react'
import { Download, Redo2, Undo2 } from 'lucide-react'
import type { ChartStylePreset, ChartView } from '@/lib/simulation'

type Props = {
 views: ChartView[]
 presets: ChartStylePreset[]
 canUndo: boolean
 canRedo: boolean
 hasRun: boolean
 onSave: (name: string) => void
 onOpen: (id: string) => void
 onDelete: (id: string) => void
 onSavePreset: (name: string) => void
 onApplyPreset: (id: string) => void
 onDeletePreset: (id: string) => void
 onUndo: () => void
 onRedo: () => void
 onExport: (format: 'svg' | 'png') => void
}

export function ChartViewControls({ views, presets, canUndo, canRedo, hasRun, onSave, onOpen, onDelete, onSavePreset, onApplyPreset, onDeletePreset, onUndo, onRedo, onExport }: Props) {
 const [name, setName] = useState('')
 const [selected, setSelected] = useState('')
 const [presetName, setPresetName] = useState('')
 const [selectedPreset, setSelectedPreset] = useState('')
 return <div className="flex flex-col gap-3 border-b border-border px-5 py-4">
  <div className="flex flex-wrap items-center gap-2">
   <button type="button" className="soft-button" disabled={!canUndo} onClick={onUndo}><Undo2 size={14}/> Undo</button>
   <button type="button" className="soft-button" disabled={!canRedo} onClick={onRedo}><Redo2 size={14}/> Redo</button>
   <span className="ml-auto text-xs text-muted-foreground">Export chart</span>
   <button type="button" className="soft-button" disabled={!hasRun} onClick={() => onExport('svg')}><Download size={14}/> SVG</button>
   <button type="button" className="soft-button" disabled={!hasRun} onClick={() => onExport('png')}><Download size={14}/> PNG</button>
  </div>
  <div className="flex flex-wrap items-end gap-2">
   <label className="min-w-36 flex-1 text-xs text-muted-foreground">New view name<input className="field mt-1" maxLength={80} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Presentation" /></label>
   <button type="button" className="soft-button" disabled={!name.trim() || !hasRun || views.length >= 100} onClick={() => { onSave(name.trim()); setName('') }}>Save view</button>
   <label className="min-w-36 flex-1 text-xs text-muted-foreground">Saved views<select className="field mt-1" value={selected} onChange={e => setSelected(e.target.value)}><option value="">Choose a view</option>{views.map(view => <option key={view.id} value={view.id}>{view.name}</option>)}</select></label>
   <button type="button" className="soft-button" disabled={!selected} onClick={() => onOpen(selected)}>Open</button>
   <button type="button" className="soft-button" disabled={!selected} onClick={() => { onDelete(selected); setSelected('') }}>Delete</button>
  </div>
  <details className="text-xs text-muted-foreground">
   <summary className="cursor-pointer font-medium text-foreground">Reusable style presets</summary>
   <div className="mt-3 flex flex-wrap items-end gap-2">
    <label className="min-w-36 flex-1">New preset name<input className="field mt-1" maxLength={80} value={presetName} onChange={e => setPresetName(e.target.value)} placeholder="e.g. Report style" /></label>
    <button type="button" className="soft-button" disabled={!presetName.trim() || presets.length >= 100} onClick={() => { onSavePreset(presetName.trim()); setPresetName('') }}>Save preset</button>
    <label className="min-w-36 flex-1">Saved presets<select className="field mt-1" value={selectedPreset} onChange={e => setSelectedPreset(e.target.value)}><option value="">Choose a preset</option>{presets.map(preset => <option key={preset.id} value={preset.id}>{preset.name}</option>)}</select></label>
    <button type="button" className="soft-button" disabled={!selectedPreset} onClick={() => onApplyPreset(selectedPreset)}>Apply preset</button>
    <button type="button" className="soft-button" disabled={!selectedPreset} onClick={() => { onDeletePreset(selectedPreset); setSelectedPreset('') }}>Delete preset</button>
   </div>
   <p className="mt-2 leading-relaxed">Presets save color, opacity, line width, and grid visibility in this project. They do not change data, annotations, or titles.</p>
  </details>
  <p className="text-xs text-muted-foreground">Views save chart settings and output selection; they use the latest completed run.</p>
 </div>
}
