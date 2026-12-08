import type { ChartSettings } from './simulation'

const NS = 'http://www.w3.org/2000/svg'

export async function exportChart(container: HTMLElement, settings: ChartSettings, filename: string, format: 'svg' | 'png', unit: string, filterDescription?: string) {
 const plot = container.querySelector('svg.recharts-surface') as SVGSVGElement | null
 if (!plot) throw new Error('The chart is not ready to export.')
 const width = Number(plot.getAttribute('width')) || plot.getBoundingClientRect().width
 const height = Number(plot.getAttribute('height')) || plot.getBoundingClientRect().height
 if (!width || !height) throw new Error('The chart is not visible. Open it before exporting.')
 const svg = document.createElementNS(NS, 'svg')
 svg.setAttribute('xmlns', NS)
 svg.setAttribute('width', String(width))
 svg.setAttribute('height', String(height + 100))
 svg.setAttribute('viewBox', `0 0 ${width} ${height + 100}`)
 const background = document.createElementNS(NS, 'rect')
 background.setAttribute('width', '100%'); background.setAttribute('height', '100%'); background.setAttribute('fill', '#ffffff')
 svg.appendChild(background)
 const title = document.createElementNS(NS, 'text')
 title.setAttribute('x', '20'); title.setAttribute('y', '28'); title.setAttribute('fill', '#20283b'); title.setAttribute('font-size', '16'); title.setAttribute('font-weight', '600'); title.setAttribute('font-family', 'Arial, sans-serif'); title.textContent = settings.title
 svg.appendChild(title)
 const copy = plot.cloneNode(true) as SVGSVGElement
 copy.setAttribute('x', '0'); copy.setAttribute('y', '42'); copy.setAttribute('width', String(width)); copy.setAttribute('height', String(height)); copy.setAttribute('font-family', 'Arial, sans-serif')
 svg.appendChild(copy)
 const legend = document.createElementNS(NS, 'text')
 legend.setAttribute('x', '20'); legend.setAttribute('y', String(height + 72)); legend.setAttribute('fill', '#596276'); legend.setAttribute('font-size', '11'); legend.setAttribute('font-family', 'Arial, sans-serif')
 const pieces = ['Simulated outcomes']
 if ((!settings.type || settings.type === 'histogram') && settings.showMedian) pieces.push('Median')
 if (settings.type !== 'scatter' && settings.showThreshold) pieces.push(`Threshold: ${settings.threshold}${unit ? ` ${unit}` : ''}`)
 if (settings.annotation) pieces.push(`${settings.annotation.label}: ${settings.annotation.value}`)
 if (settings.xViewport) pieces.push(`View: ${settings.xViewport.min} to ${settings.xViewport.max}`)
 legend.textContent = pieces.join('  •  ')
 svg.appendChild(legend)
 if (filterDescription) {
  const filter = document.createElementNS(NS, 'text')
  filter.setAttribute('x', '20'); filter.setAttribute('y', String(height + 90)); filter.setAttribute('fill', '#596276'); filter.setAttribute('font-size', '11'); filter.setAttribute('font-family', 'Arial, sans-serif'); filter.textContent = filterDescription
  svg.appendChild(filter)
 }
 const source = new XMLSerializer().serializeToString(svg)
 const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }))
 const save = (url: string, extension: string) => { const link = document.createElement('a'); link.href = url; link.download = `${filename}.${extension}`; link.click() }
 if (format === 'svg') { save(url, 'svg'); setTimeout(() => URL.revokeObjectURL(url), 1000); return }
 try {
  const image = new Image()
  image.crossOrigin = 'anonymous'
  await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('Could not render the chart image.')); image.src = url })
  const canvas = document.createElement('canvas'); canvas.width = Math.round(width * 2); canvas.height = Math.round((height + 100) * 2)
  const context = canvas.getContext('2d'); if (!context) throw new Error('Canvas export is unavailable in this browser.')
  context.scale(2, 2); context.drawImage(image, 0, 0)
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Could not create the PNG image.')
  const pngUrl = URL.createObjectURL(blob); save(pngUrl, 'png'); setTimeout(() => URL.revokeObjectURL(pngUrl), 1000)
 } finally { URL.revokeObjectURL(url) }
}
