import { buildPersonalPreview } from '../report/personal-preview.ts'
import { nextTwelveMonthWindow } from '../report/calendar-window.ts'
import { CATEGORY_SCENARIOS } from '../report/category-catalog.ts'
import { annualExampleComparison } from '../report/annual-example.ts'
import { calculateSaju } from '@orrery/core/saju'
import { buildCategoryReading, buildBundleReading } from '../report/category-readings.ts'

/** No-order, no-charge check at build time: fixed fictional charts and clock instants. */
export function verifyAnnualLanding() {
  const { first, second } = CATEGORY_SCENARIOS[0]
  const cases = [
    ['2026-12-31T12:59:59Z', 'Australia/Sydney', '2027-01', '2027-12'],
    ['2026-12-31T13:00:00Z', 'Australia/Sydney', '2027-02', '2028-01'],
    ['2026-12-31T13:00:00Z', 'America/Los_Angeles', '2027-01', '2027-12'],
    ['2027-01-01T08:00:00Z', 'America/Los_Angeles', '2027-02', '2028-01'],
    ['2027-01-31T13:00:00Z', 'Australia/Sydney', '2027-03', '2028-02'],
  ]
  const check = (kind: 'year' | 'bundle', instant: string, timezone: string, start: string, end: string) => {
    const now = new Date(instant)
    const paid = nextTwelveMonthWindow(now, timezone)
    const free = buildPersonalPreview(kind, { first, second, year: 2027 }, now, timezone)
    if (paid.start !== start || paid.end !== end || free.forecastWindow?.start !== start || free.forecastWindow?.end !== end || free.forecastWindow.timezone !== paid.timezone || free.monthly.length !== 0 || !free.excerpts.length) {
      throw new Error('Annual landing regression failed: ' + kind + ' ' + instant + ' ' + timezone)
    }
  }
  for (const [instant, timezone, start, end] of cases) check('year', instant, timezone, start, end)
  check('bundle', '2027-01-01T08:00:00Z', 'America/Los_Angeles', '2027-02', '2028-01')
  const a = calculateSaju(first), partner = calculateSaju(second)
  const annual = buildCategoryReading('year', a, { year: 2027, periodStart: '2027-02', periodTimezone: 'Australia/Sydney' })
  const bundle = buildBundleReading(a, partner, 2027, 2027, '2027-02', 'Australia/Sydney')
  for (const reading of [annual, bundle.annual]) {
    if (reading.months.length !== 12 || reading.months[0].label !== 'February 2027' || reading.months.at(-1)?.label !== 'January 2028') throw new Error('Annual report months do not match the rolling forecast')
  }
  annualExampleComparison()
  console.log('Annual landing checks passed: five timezone-boundary previews, bundle window, report months, distinct fictional comparison, locked monthly answers.')
}
