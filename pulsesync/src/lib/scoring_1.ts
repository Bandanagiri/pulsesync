export type UOMType = 'NUMERIC_MIN' | 'NUMERIC_MAX' | 'TIMELINE' | 'ZERO'

export function calcProgressScore(uom: UOMType, target: number, actual: number): number {
  if (actual == null || isNaN(actual)) return 0
  switch (uom) {
    case 'NUMERIC_MIN':
      return target === 0 ? 0 : Math.min(100, (actual / target) * 100)
    case 'NUMERIC_MAX':
      return actual === 0 ? 0 : target === 0 ? 0 : Math.min(100, (target / actual) * 100)
    case 'TIMELINE':
      return 100 // Date-based: if submitted = 100%
    case 'ZERO':
      return actual === 0 ? 100 : 0
    default:
      return 0
  }
}

export function scoreGrade(score: number) {
  if (score >= 90) return { label: 'Excellent', color: '#10b981' }
  if (score >= 80) return { label: 'Strong', color: '#10b981' }
  if (score >= 60) return { label: 'On Track', color: '#f59e0b' }
  if (score >= 40) return { label: 'At Risk', color: '#f59e0b' }
  return { label: 'Behind', color: '#f43f5e' }
}

export function scoreColor(score: number) {
  if (score >= 80) return '#10b981'
  if (score >= 50) return '#f59e0b'
  return '#f43f5e'
}

export function fmtNum(n: number | null | undefined): string {
  if (n == null || isNaN(n)) return '—'
  if (Math.abs(n) >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`
  if (Math.abs(n) >= 100000) return `₹${(n / 100000).toFixed(1)}L`
  return n.toString()
}
