import { describe, expect, it } from 'vitest'
import { deliverCareerAnswer, type CareerYearEvidence } from '../../packages/core/src/report/career-answer-delivery.ts'
import { calculateSaju } from '../../packages/core/src/saju.ts'
import { CATEGORY_SCENARIOS } from './category-catalog.ts'
import { buildCategoryReading } from './category-readings.ts'

const chart = calculateSaju(CATEGORY_SCENARIOS[0].first)
const chapter = buildCategoryReading('career', chart, { year: 2026 }).chapters.find(c => c.id === 'feedback-and-boundaries')!
const supported: CareerYearEvidence = { year: 2028, direction: 'Potential support / outlet under the stated rule', workTension: false, stemGod: 'Regular income' }
const read = (years: CareerYearEvidence[]) => deliverCareerAnswer(chapter.id, chapter, years).join('\n')

describe('career timing evidence', () => {
  it('withholds a date for missing evidence', () => {
    expect(read([])).not.toMatch(/\d{4}/)
    expect(read([])).toContain('too few annual chart details')
  })
  it('explains a mixed signal without promoting it to an improvement year', () => {
    const mixed = read([{ ...supported, workTension: true }])
    expect(mixed).toContain('Each year with a sign of support also brings pressure')
    expect(mixed).toContain('a role with clearly paid hours')
    expect(mixed).not.toContain('first year worth reviewing')
  })
  it('retains a supported year when the work check is clear', () => {
    expect(read([supported])).toContain('2028 is the first year worth reviewing for predictable pay')
  })
})
