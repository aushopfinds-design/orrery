import type { SajuResult } from '../types.ts'
import { buildTraditionalCategory } from './traditional-reading.ts'

export function buildCompatibilityReading(first: SajuResult, second: SajuResult, referenceYear = new Date().getFullYear()) {
  return buildTraditionalCategory('compatibility', first, referenceYear, second)
}
