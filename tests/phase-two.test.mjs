import test from 'node:test'
import assert from 'node:assert/strict'
import { cumulativeData } from '../lib/graph-data.ts'
import { applyChartStyle, chartStyle, isChartStyle } from '../lib/chart-style.ts'
import { defaultChart } from '../lib/simulation.ts'

test('empirical cumulative values include ties and use all trials', () => {
 assert.deepEqual(cumulativeData([3, 1, 2, 2]), [
  { value: 1, count: 1, percent: 25 },
  { value: 2, count: 3, percent: 75 },
  { value: 3, count: 4, percent: 100 },
 ])
 assert.deepEqual(cumulativeData([]), [])
})

test('style presets retain data bindings and annotations', () => {
 const chart = { ...defaultChart, type: 'scatter', xField: 'units_sold', annotation: { value: 100, label: 'Target' } }
 const style = { color: '#123456', opacity: 0.4, lineWidth: 4, showGrid: false }
 const updated = applyChartStyle(chart, style)
 assert.deepEqual(chartStyle(updated), style)
 assert.equal(updated.xField, 'units_sold')
 assert.deepEqual(updated.annotation, chart.annotation)
 assert.equal(updated.threshold, chart.threshold)
 assert.deepEqual(chartStyle(defaultChart), { color: defaultChart.color, opacity: 0.85, lineWidth: 2, showGrid: true })
})

test('saved style presets validate bounded values', () => {
 const style = chartStyle(defaultChart)
 assert.equal(isChartStyle(style), true)
 assert.equal(isChartStyle({ ...style, opacity: 9 }), false)
 assert.equal(isChartStyle({ ...style, lineWidth: NaN }), false)
 assert.equal(isChartStyle({ ...style, color: 'red' }), false)
})
