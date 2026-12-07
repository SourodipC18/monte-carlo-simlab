'use client'

import { useState } from 'react'
import { Download, Redo2, Undo2 } from 'lucide-react'
import type { ChartView } from '@/lib/simulation'

type Props = {
 views: ChartView[]
 canUndo: boolean
 canRedo: boolean
 hasRun: boolean
 onSave: (name: string) => void
 onOpen: (id: string) => void
 onDelete: (id: string) => void
 onUndo: () => void
 onRedo: () => void
 onExport: (format: 'svg' | 'png') => void
}

export function ChartViewControls({ views, canUndo, canRedo, hasRun, onSave, onOpen, onDelete, onUndo, onRedo, onExport }: Props) {
 const [name, setName] = useState('')
 const [selected, setSelected] = useState('')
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
  <p className="text-xs text-muted-foreground">Views save chart settings and output selection; they use the latest completed run.</p>
 </div>
}
