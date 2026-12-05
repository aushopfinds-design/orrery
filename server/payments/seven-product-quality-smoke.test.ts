import * as independent from './independent-audit.ts'
import { describe, expect, it, vi } from 'vitest'
import { issueReport } from './report.ts'
import { ReportQualityGateError } from './report.ts'
import { CATEGORY_SCENARIOS } from '../../src/report/category-catalog.ts'
import { BUYER_QUESTIONS } from '../../src/report/buyer-outline.ts'

const first = CATEGORY_SCENARIOS[0].first
const second = CATEGORY_SCENARIOS[0].second
const orderId = '12345678-1234-4234-8234-123456789012'

describe('seven-product sandbox fulfillment smoke tests', () => {
  const cases = [
    { kind: 'complete' as const, first },
    { kind: 'career' as const, first },
    { kind: 'compatibility' as const, first, second },
    { kind: 'year' as const, first, year: 2027, periodStart: '2027-01', periodTimezone: 'America/New_York' },
    { kind: 'business' as const, first },
    { kind: 'wellbeing' as const, first },
    { kind: 'bundle' as const, first, second, year: 2027, periodStart: '2027-01', periodTimezone: 'America/New_York' },
  ]
  for (const input of cases) {
    it(`generates a QA PDF for ${input.kind} in sandbox mode`, async () => {
      const report = await issueReport(input, orderId, 2026, 'test')
      expect(Buffer.from(report.pdf, 'base64').subarray(0, 5).toString()).toBe('%PDF-')
      expect(report.text.length).toBeGreaterThan(100)
      expect(report.qualityAudit).toBeDefined()
      if (input.kind !== 'bundle') {
        expect(BUYER_QUESTIONS[input.kind]).toHaveLength(7)
      }
      expect(report.qualityAudit?.passed).toBe(true)
      expect(report.qualityAudit?.requiresHumanReview).toBe(false)
      expect(report.answerProvenance).toHaveLength(input.kind === 'bundle' ? 10 : 7)
    }, 120000)
  }

  it('does not create a live PDF when the product fails the quality gate', async () => {
    const prepared = await independent.verifiedReportChart(second)
    const unavailable = { ...prepared, verification: { ...prepared.verification, status: 'unavailable' as const } }
    const verifiedFirst = await independent.verifiedReportChart(first)
    const audit = vi.spyOn(independent, 'verifiedReportChart').mockResolvedValueOnce(verifiedFirst).mockResolvedValueOnce(unavailable)
    try {
      await expect(issueReport({ kind: 'compatibility', first, second }, orderId, 2026, 'live'))
        .rejects.toMatchObject({ name: 'ReportQualityGateError', code: 'report_quality_gate_failed' } satisfies Partial<ReportQualityGateError>)
    } finally {
      audit.mockRestore()
    }
  }, 120000)
})
