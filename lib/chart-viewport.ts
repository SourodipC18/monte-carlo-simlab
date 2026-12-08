export type Viewport = { min: number; max: number }

export function isViewport(value: unknown): value is Viewport {
 if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
 const range = value as Record<string, unknown>
 return typeof range.min === 'number' && typeof range.max === 'number' && Number.isFinite(range.min) && Number.isFinite(range.max) && range.min < range.max && Number.isFinite(range.max - range.min)
}

export function dataRange(values: number[]): Viewport {
 let min = Infinity, max = -Infinity
 for (const value of values) if (Number.isFinite(value)) { min = Math.min(min, value); max = Math.max(max, value) }
 if (!Number.isFinite(min)) return { min: 0, max: 1 }
 if (min === max) return { min: min - Math.max(0.5, Math.abs(min) * 0.01), max: max + Math.max(0.5, Math.abs(max) * 0.01) }
 return { min, max }
}

export function zoomRange(range: Viewport, factor: number): Viewport {
 const half = (range.max - range.min) * factor / 2
 const center = range.min / 2 + range.max / 2
 const min = center - half, max = center + half
 return Number.isFinite(min) && Number.isFinite(max) && Number.isFinite(max - min) && min < max ? { min, max } : range
}

export function panRange(range: Viewport, fraction: number): Viewport {
 const shift = (range.max - range.min) * fraction
 const min = range.min + shift, max = range.max + shift
 return Number.isFinite(min) && Number.isFinite(max) && Number.isFinite(max - min) && min < max ? { min, max } : range
}
