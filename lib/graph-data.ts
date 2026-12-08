export function cumulativeData(values: number[]) {
 const sorted = [...values].sort((a, b) => a - b)
 const result: { value: number; count: number; percent: number }[] = []
 for (let i = 0; i < sorted.length; i++) {
  if (i === sorted.length - 1 || sorted[i] !== sorted[i + 1]) result.push({ value: sorted[i], count: i + 1, percent: (i + 1) / sorted.length * 100 })
 }
 return result
}
