import type { SajuResult } from '../types.ts'
import { buildTraditionalCategory } from './traditional-reading.ts'

export function buildBalanceReading(result: SajuResult, referenceYear = new Date().getFullYear()) {
  return buildTraditionalCategory('wellbeing', result, referenceYear)
}
