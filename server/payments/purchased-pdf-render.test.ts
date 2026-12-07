import { describe, expect, it } from 'vitest'
import { PDFDocument } from 'pdf-lib'
import { CATEGORY_SCENARIOS } from '../../src/report/category-catalog.ts'
import { issueReport, validateLiveReport } from './report.ts'

const orderId = '7d4767b6-23f3-4d9a-a57c-dc7af66e9244'
const first = { ...CATEGORY_SCENARIOS[0].first, unknownTime: true }
const order = { kind: 'year' as const, first, year: 2027, periodStart: '2027-01', periodEnd: '2027-12', periodTimezone: 'Australia/Sydney' }

describe('shared customer PDF protections', () => {
  it('keeps an unsupported optional greeting out of the delivered report and card', async () => {
    const report = await issueReport({ ...order, recipientName: '???' }, orderId, 2026)
    expect(report.recipientName).toBeUndefined()
    expect(report.cards[0].displayName).toBe('Your Personal Key')
    expect(report.nextSteps).toHaveLength(3)
    expect(report.calculationVerification?.status).toBe('verified')
    expect(report.qualityAudit?.requiresHumanReview).toBe(false)
    expect(report.text).toContain('Hour: Unknown')
    expect(report.text).not.toMatch(/include that demand in the same decision|Make room for this while dealing with/u)
    expect((await PDFDocument.load(Buffer.from(report.pdf, 'base64'))).getPageCount()).toBeGreaterThan(8)
  }, 120000)

  it('uses the actual live pre-check and paid PDF path for a matching synthetic chart without a charge', async () => {
    await validateLiveReport(order, orderId, 2026)
    const report = await issueReport({ ...order, recipientName: 'Zoë Example' }, orderId, 2026, 'live')
    expect(report.cards[0].displayName).toBe('Zoë Example')
    expect(report.nextSteps).toHaveLength(3)
    expect(report.qualityAudit).toBeUndefined()
  }, 120000)
})
