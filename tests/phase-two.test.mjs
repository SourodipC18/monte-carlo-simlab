import test from 'node:test'
import assert from 'node:assert/strict'
import { cumulativeData } from '../lib/graph-data.ts'

test('empirical cumulative values include ties and use all trials', () => {
 assert.deepEqual(cumulativeData([3, 1, 2, 2]), [
  { value: 1, count: 1, percent: 25 },
  { value: 2, count: 3, percent: 75 },
  { value: 3, count: 4, percent: 100 },
 ])
 assert.deepEqual(cumulativeData([]), [])
})
