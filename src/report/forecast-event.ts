import { REPORT_PRICE_CENTS } from './pricing.ts'
import type { PricedReportKind } from './pricing.ts'

export const FORECAST_EVENT_ID = 'forecast-usd1-20261207'
export const FORECAST_EVENT_CENTS = 100
export const FORECAST_EVENT_START = Date.parse('2026-12-07T03:47:00Z')
export const FORECAST_EVENT_END = FORECAST_EVENT_START + 30 * 60 * 1000

export function forecastEventActive(at: number) {
  return at >= FORECAST_EVENT_START && at < FORECAST_EVENT_END
}

export function currentStorePrice(kind: PricedReportKind, live: boolean, at: number) {
  return kind === 'year' && live && forecastEventActive(at) ? FORECAST_EVENT_CENTS : REPORT_PRICE_CENTS[kind]
}
