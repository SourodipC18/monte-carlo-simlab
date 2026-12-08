import test from 'node:test'
import assert from 'node:assert/strict'
import { cumulativeData } from '../lib/graph-data.ts'
import { applyChartStyle, chartStyle, isChartStyle } from '../lib/chart-style.ts'
import { defaultChart } from '../lib/simulation.ts'
import { dataRange, isViewport, panRange, zoomRange } from '../lib/chart-viewport.ts'
import { inSelection, selectTrialIndexes } from '../lib/chart-selection.ts'

test('range selection includes both endpoints and preserves trial indexes', () => {
 const trials = [{ x: 1 }, { x: 2 }, { x: 3 }, { x: 2 }, { x: 4 }]
 const selection = { min: 2, max: 3 }
 assert.deepEqual(selectTrialIndexes(trials, 'x', selection), [1, 2, 3])
 assert.equal(inSelection(trials[0], 'x', selection), false)
 assert.deepEqual(selectTrialIndexes(trials, 'x', { min: 2, max: 2 }), [1, 3])
 assert.deepEqual(selectTrialIndexes(trials, 'missing', selection), [])
})

test('viewport navigation preserves ranges and handles constant data', () => {
 assert.deepEqual(dataRange([2, 10, 5]), { min: 2, max: 10 })
 assert.deepEqual(dataRange([3, 3]), { min: 2.5, max: 3.5 })
 assert.deepEqual(zoomRange({ min: 0, max: 100 }, 0.5), { min: 25, max: 75 })
 assert.deepEqual(panRange({ min: 25, max: 75 }, -0.25), { min: 12.5, max: 62.5 })
 assert.equal(isViewport({ min: 1, max: 2 }), true)
 assert.equal(isViewport({ min: 2, max: 1 }), false)
 assert.equal(isViewport({ min: -1e308, max: 1e308 }), false)
})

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
