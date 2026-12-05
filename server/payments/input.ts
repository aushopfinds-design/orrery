import { isCareerFocus, type CareerFocus } from '../../src/report/career-focus.ts'
import { normalizePreviewBirth } from '../../src/utils/preview-draft.ts'
import { isPreviewKind } from '../../src/report/personal-products.ts'
import type { PreviewKind } from '../../src/report/personal-products.ts'
import type { BirthInput } from '../../packages/core/src/types.ts'
import { PaymentError } from './config.ts'
import { endTwelveMonthWindow, parseCalendarMonth } from '../../src/report/calendar-window.ts'

export const uuid = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v)
export interface OrderInput { kind: PreviewKind; first: BirthInput; second?: BirthInput; year?: number; periodStart?: string; periodEnd?: string; periodTimezone?: string; customerTimezone?: string; recipientName?: string; marketingConsent?: boolean; careerFocus?: CareerFocus }
export function orderInput(value: unknown): OrderInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new PaymentError('invalid_order')
  const v = value as Record<string, unknown>
  if (Object.keys(v).some(k => !['kind', 'first', 'second', 'year', 'periodStart', 'periodEnd', 'periodTimezone', 'customerTimezone', 'recipientName', 'marketingConsent', 'careerFocus'].includes(k)) || typeof v.kind !== 'string' || !isPreviewKind(v.kind)) throw new PaymentError('invalid_order')
  if (v.marketingConsent !== undefined && typeof v.marketingConsent !== 'boolean') throw new PaymentError('invalid_order')
  const careerFocus = isCareerFocus(v.careerFocus) ? v.careerFocus : undefined
  if (v.careerFocus !== undefined && (!careerFocus || v.kind !== 'career')) throw new PaymentError('invalid_order')
  const recipientName = typeof v.recipientName === 'string' ? v.recipientName.trim().normalize('NFC') : undefined
  if (v.recipientName !== undefined && (typeof v.recipientName !== 'string' || (recipientName && (recipientName.length > 40 || !/^[\p{L}\p{M} .’'-]+$/u.test(recipientName))))) throw new PaymentError('invalid_order')
  const first = normalizePreviewBirth(v.first), second = normalizePreviewBirth(v.second)
  const paired = v.kind === 'compatibility' || v.kind === 'bundle'
  if (!first || (paired && !second) || (!paired && v.second !== undefined)) throw new PaymentError('invalid_birth_details')
  // Reject future birth dates without rejecting today's date in a different time zone.
  for (const person of [first, ...(paired && second ? [second] : [])]) {
    if (Date.UTC(person.year, person.month - 1, person.day) > Date.now() + 86_400_000) throw new PaymentError('invalid_birth_details')
  }
  const annual = v.kind === 'year' || v.kind === 'bundle', currentYear = new Date().getUTCFullYear()
  if (annual && (!Number.isInteger(v.year) || (v.year as number) < currentYear || (v.year as number) > currentYear + 10)) throw new PaymentError('invalid_report_year')
  if (!annual && v.year !== undefined) throw new PaymentError('invalid_report_year')
  const periodStart = typeof v.periodStart === 'string' && parseCalendarMonth(v.periodStart) ? v.periodStart : undefined
  if (v.periodStart !== undefined && !periodStart) throw new PaymentError('invalid_report_period')
  if (v.periodEnd !== undefined && (typeof v.periodEnd !== 'string' || !parseCalendarMonth(v.periodEnd) || (periodStart && endTwelveMonthWindow(periodStart) !== v.periodEnd))) throw new PaymentError('invalid_report_period')
  if (periodStart && !v.periodEnd) throw new PaymentError('invalid_report_period')
  if (v.periodTimezone !== undefined && typeof v.periodTimezone !== 'string') throw new PaymentError('invalid_report_period')
  if (v.customerTimezone !== undefined && typeof v.customerTimezone !== 'string') throw new PaymentError('invalid_report_period')
  const safeTimezone = (value: unknown) => {
    if (typeof value !== 'string' || value.length > 100) throw new PaymentError('invalid_report_period')
    try { return new Intl.DateTimeFormat('en', { timeZone: value }).resolvedOptions().timeZone }
    catch { throw new PaymentError('invalid_report_period') }
  }
  return { kind: v.kind, first, ...(careerFocus ? { careerFocus } : {}), ...(v.marketingConsent !== undefined ? { marketingConsent: v.marketingConsent as boolean } : {}), ...(recipientName ? { recipientName } : {}), ...(paired ? { second: second! } : {}), ...(annual ? { year: v.year as number } : {}), ...(periodStart ? { periodStart } : {}), ...(v.periodEnd ? { periodEnd: v.periodEnd as string } : {}), ...(v.periodTimezone ? { periodTimezone: safeTimezone(v.periodTimezone) } : {}), ...(v.customerTimezone ? { customerTimezone: safeTimezone(v.customerTimezone) } : {}) }
}
