import type { ChartSettings, ChartStyle } from './simulation'

export function chartStyle(settings: ChartSettings): ChartStyle {
 return { color: settings.color, opacity: settings.opacity ?? 0.85, lineWidth: settings.lineWidth ?? 2, showGrid: settings.showGrid ?? true }
}

export function applyChartStyle(settings: ChartSettings, style: ChartStyle): ChartSettings {
 return { ...settings, ...style }
}

export function isChartStyle(value: unknown): value is ChartStyle {
 if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
 const style = value as Record<string, unknown>
 return typeof style.color === 'string' && /^#[0-9a-f]{6}$/i.test(style.color)
  && typeof style.opacity === 'number' && Number.isFinite(style.opacity) && style.opacity >= 0.1 && style.opacity <= 1
  && typeof style.lineWidth === 'number' && Number.isFinite(style.lineWidth) && style.lineWidth >= 1 && style.lineWidth <= 6
  && typeof style.showGrid === 'boolean'
}
