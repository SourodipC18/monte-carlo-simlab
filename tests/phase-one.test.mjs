import test from 'node:test'
import assert from 'node:assert/strict'
import { blankModel, histogram, launchModel, parseWeights, percentile, simulate, summary, validate } from '../lib/simulation.ts'

const model = () => structuredClone(blankModel)

test('constant input and repeated references are exact', () => {
 const m = model(); m.variables[0].a = 7; m.outputs[0].formula = 'x * 3'; m.trials = 100
 assert.ok(simulate(m).trials.every(row => row.result === 21))
 m.variables[0].distribution = 'uniform'; m.variables[0].a = 0; m.variables[0].b = 1; m.outputs[0].formula = 'x - x'
 assert.ok(simulate(m).trials.every(row => row.result === 0))
})

test('identical seed and model reproduce ordered values', () => {
 const m = structuredClone(launchModel); m.trials = 1000
 assert.deepEqual(simulate(m).trials, simulate(m).trials)
 m.seed++
 assert.notDeepEqual(simulate(m).trials, simulate({ ...m, seed: m.seed - 1 }).trials)
})

test('fixed uniform reference run is within 0.01 of theoretical mean and probability', () => {
 const m = model(); m.trials = 100000; m.seed = 12345; Object.assign(m.variables[0], { distribution: 'uniform', a: 0, b: 1 })
 const values = simulate(m).trials.map(row => row.result)
 assert.ok(Math.abs(summary(values).mean - .5) < .01)
 assert.ok(Math.abs(values.filter(value => value < .5).length / values.length - .5) < .01)
})

test('percentiles, bins, and boundary comparisons are correct', () => {
 const values = [0, 1, 2, 3, 4]
 assert.equal(percentile(values, .25), 1)
 assert.equal(percentile(values, .5), 2)
 assert.equal(percentile(values, .9), 3.6)
 assert.deepEqual(histogram(values, 2).map(bin => bin.count), [2, 3])
 assert.equal(histogram(values, 2).reduce((sum, bin) => sum + bin.count, 0), values.length)
 assert.equal(values.filter(v => v < 2).length, 2)
 assert.equal(values.filter(v => v <= 2).length, 3)
 assert.equal(values.filter(v => v >= 1 && v <= 3).length, 3)
})

test('invalid weights, formulas, and unsafe identifiers are rejected', () => {
 assert.deepEqual(parseWeights('1:2, broken'), [])
 assert.deepEqual(parseWeights('1:, 2:3'), [])
 const m = model(); Object.assign(m.variables[0], { distribution: 'discrete', weights: '1:2, broken' })
 assert.ok(validate(m).some(error => error.includes('weights')))
 m.variables[0].distribution = 'constant'; m.outputs[0].formula = 'missing + 1'
 assert.ok(validate(m).some(error => error.includes('unknown reference')))
 m.variables[0].id = '__proto__'
 assert.ok(validate(m).some(error => error.includes('identifier')))
})

test('non-finite formula results do not produce a completed run', () => {
 const m = model(); m.outputs[0].formula = '1 / 0'
 assert.throws(() => simulate(m), /invalid number/)
})
