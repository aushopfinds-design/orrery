import { describe, expect, it } from 'vitest'
import type Stripe from 'stripe'
import { currentStorePrice, FORECAST_EVENT_CENTS, FORECAST_EVENT_ID, FORECAST_EVENT_START, FORECAST_EVENT_END } from '../../src/report/forecast-event.ts'
import { REPORT_PRICE_CENTS, ACTIVE_PRODUCT_KINDS } from '../../src/report/pricing.ts'
import { LIVE_CATALOG, liveOrderPriceMatches } from './live-catalog.ts'
const forecast = LIVE_CATALOG.year!
const product = { id: forecast.product, active: true, livemode: true, metadata: { report_kind: 'year' }, default_price: forecast.price }
const regular = { id: forecast.price, product, livemode: true, currency: 'usd', unit_amount: 1099, tax_behavior: 'inclusive', type: 'one_time' } as unknown as Stripe.Price
const promo = { ...regular, id: 'price_inlineFixture', unit_amount: FORECAST_EVENT_CENTS }
describe('2027 Forecast 30-minute event', () => {
  it('opens exactly 30 minutes for live Forecast only and automatically reverts', () => {
    expect(FORECAST_EVENT_END-FORECAST_EVENT_START).toBe(30 * 60 * 1000)
    expect(currentStorePrice('year', true, FORECAST_EVENT_START - 1)).toBe(1099)
    expect(currentStorePrice('year', true, FORECAST_EVENT_START)).toBe(100)
    expect(currentStorePrice('year', true, FORECAST_EVENT_END - 1)).toBe(100)
    expect(currentStorePrice('year', true, FORECAST_EVENT_END)).toBe(1099)
    expect(currentStorePrice('year', false, FORECAST_EVENT_START)).toBe(1099)
    for (const kind of ACTIVE_PRODUCT_KINDS.filter(k=>k!=='year'))
      expect(currentStorePrice(kind, true, FORECAST_EVENT_START)).toBe(REPORT_PRICE_CENTS[kind])
  })
  it('binds fulfillment to signed event metadata, exact amount, product and currency', () => {
    expect(liveOrderPriceMatches('year', regular, 1099)).toBe(true)
    expect(liveOrderPriceMatches('year', promo, 100, FORECAST_EVENT_ID)).toBe(true)
    expect(liveOrderPriceMatches('year', promo, 100)).toBe(false)
    expect(liveOrderPriceMatches('year', promo, 100, 'wrong')).toBe(false)
    expect(liveOrderPriceMatches('career', promo, 100, FORECAST_EVENT_ID)).toBe(false)
    expect(liveOrderPriceMatches('year', {...promo,currency:'aud'}, 100, FORECAST_EVENT_ID)).toBe(false)
    expect(liveOrderPriceMatches('year', {...promo,tax_behavior:'exclusive'}, 100, FORECAST_EVENT_ID)).toBe(false)
    expect(liveOrderPriceMatches('year', {...promo,product:{...product,id:'prod_wrong'} as unknown as Stripe.Product}, 100, FORECAST_EVENT_ID)).toBe(false)
    expect(liveOrderPriceMatches('year', {...promo,livemode:false}, 100, FORECAST_EVENT_ID)).toBe(false)
  })
})
