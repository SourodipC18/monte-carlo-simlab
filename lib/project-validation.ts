import { validate, type Model, type Project } from './simulation'
import { isChartStyle } from './chart-style'
import { isViewport } from './chart-viewport'

const object = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const text = (v: unknown) => typeof v === 'string' && v.length <= 10000
const number = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const distributions = new Set(['constant', 'uniform', 'normal', 'triangular', 'bernoulli', 'discrete'])

function isModel(value: unknown): value is Model {
 if (!object(value) || !text(value.name) || !number(value.trials) || !number(value.seed) || !Array.isArray(value.variables) || !Array.isArray(value.outputs) || value.variables.length > 100 || value.outputs.length > 100) return false
 if (!value.variables.every(v => object(v) && text(v.id) && text(v.name) && text(v.description) && text(v.unit) && text(v.weights) && typeof v.round === 'boolean' && typeof v.distribution === 'string' && distributions.has(v.distribution) && number(v.a) && number(v.b) && number(v.c))) return false
 if (!value.outputs.every(o => object(o) && text(o.id) && text(o.name) && text(o.formula) && text(o.unit))) return false
 return validate(value as Model).length === 0
}

function isChart(c: unknown): boolean {
 if (!object(c)) return false
 if (!text(c.title) || !text(c.xTitle) || !text(c.yTitle) || typeof c.color !== 'string' || !/^#[0-9a-f]{6}$/i.test(c.color) || !Number.isInteger(c.bins) || (c.bins as number) < 5 || (c.bins as number) > 60 || !number(c.threshold) || typeof c.showThreshold !== 'boolean' || typeof c.showMedian !== 'boolean') return false
 if (c.type !== undefined && (typeof c.type !== 'string' || !['histogram', 'cumulative', 'scatter'].includes(c.type))) return false
 if (c.xField !== undefined && !text(c.xField)) return false
 if (c.yField !== undefined && !text(c.yField)) return false
 if (c.annotation !== undefined && (!object(c.annotation) || !number(c.annotation.value) || !text(c.annotation.label))) return false
 if (c.opacity !== undefined && (!number(c.opacity) || c.opacity < 0.1 || c.opacity > 1)) return false
 if (c.lineWidth !== undefined && (!number(c.lineWidth) || c.lineWidth < 1 || c.lineWidth > 6)) return false
 if (c.showGrid !== undefined && typeof c.showGrid !== 'boolean') return false
 if (c.histogramScale !== undefined && c.histogramScale !== 'count' && c.histogramScale !== 'percent') return false
 if (c.xViewport !== undefined && !isViewport(c.xViewport)) return false
 return true
}

export function isProject(value: unknown): value is Project {
 if (!object(value) || !isModel(value.model) || !isChart(value.chart) || typeof value.outputId !== 'string') return false
 if (value.chartViews !== undefined && (!Array.isArray(value.chartViews) || value.chartViews.length > 100 || !value.chartViews.every(v => object(v) && text(v.id) && text(v.name) && text(v.outputId) && isChart(v.chart)))) return false
 if (value.chartPresets !== undefined && (!Array.isArray(value.chartPresets) || value.chartPresets.length > 100 || !value.chartPresets.every(p => object(p) && text(p.id) && text(p.name) && isChartStyle(p.style)))) return false
 if (value.run === null) return true
 const run = value.run
 if (!object(run) || !isModel(run.model) || !text(run.engine) || typeof run.completedAt !== 'string' || !Number.isFinite(Date.parse(run.completedAt)) || !Array.isArray(run.trials) || run.trials.length !== run.model.trials) return false
 const ids = [...run.model.variables, ...run.model.outputs].map(v => v.id)
 return run.trials.every(row => object(row) && ids.every(id => Object.prototype.hasOwnProperty.call(row, id) && number(row[id])))
}

export function parseProjectImport(value: unknown): Project {
 if (!object(value) || value.format !== 'trialroom-project' || value.version !== 1 || !isProject(value.project)) throw new Error('This file is not a valid Trialroom project. Your open project was not changed.')
 return value.project
}
