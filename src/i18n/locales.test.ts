import { describe, expect, it } from 'vitest'
import { LOCALES, messages } from './index.ts'
import en from './locales/en.ts'
import { koWebsiteCopy } from './locales/ko-website.ts'

const REFERENCE_KEYS = Object.keys(en).sort()
const KOREAN_APPROVED_KEYS = [...new Set([...REFERENCE_KEYS, ...Object.keys(koWebsiteCopy)])].sort()
/** Keys whose value is legitimately empty in some languages (CJK-only unit suffixes). */
const MAY_BE_EMPTY = /Suffix$/

describe('i18n locale parity', () => {
  it('has a message table for every locale in LOCALES', () => {
    for (const { code } of LOCALES) {
      expect(messages[code], `messages missing for '${code}'`).toBeDefined()
    }
  })

  it('has no message table for unknown locales', () => {
    const known = new Set<string>(LOCALES.map(l => l.code))
    for (const code of Object.keys(messages)) {
      expect(known.has(code), `unexpected locale '${code}' in messages`).toBe(true)
    }
  })

  for (const { code } of LOCALES) {
    it(`'${code}' has the expected key set`, () => {
      const keys = Object.keys(messages[code]).sort()
      const referenceKeys = code === 'ko' ? KOREAN_APPROVED_KEYS : REFERENCE_KEYS
      const missing = referenceKeys.filter(k => !keys.includes(k))
      const extra = keys.filter(k => !referenceKeys.includes(k))
      expect(missing, `missing in '${code}'`).toEqual([])
      expect(extra, `extra in '${code}'`).toEqual([])
    })

    it(`'${code}' has no empty values outside suffix keys`, () => {
      const empty = Object.entries(messages[code])
        .filter(([k, v]) => !MAY_BE_EMPTY.test(k) && v.trim() === '')
        .map(([k]) => k)
      expect(empty).toEqual([])
    })
  }

  it('shows current one-time USD prices separately from the free preview', () => {
    for (const { code } of LOCALES) {
      const copy = messages[code]
      const priceKeys = [
        'buyer.price.launch', 'buyer.price.note', 'buyer.price.short', 'buyer.focus.text',
        'home.products.note', 'complete.priceNote', 'category.product.priceNote',
        'home.faq.payment.answer', 'destiny.catalog.one', 'destiny.catalog.two',
      ]
      for (const key of priceKeys) {
        expect(copy[key], `${code}: ${key}`).not.toMatch(/planned|proposed|launch price|at launch|not open yet|예정|출시가/i)
      }
      expect(copy['buyer.price.note']).toMatch(/USD/)
      expect(copy['buyer.price.note']).toMatch(/one-time|1회/i)
      expect(copy['buyer.checkout.previewFree']).toMatch(/free|무료/i)
    }
  })

  it('date.monthDay contains both placeholders in every locale', () => {
    for (const { code } of LOCALES) {
      const tpl = messages[code]['date.monthDay']
      expect(tpl, `'${code}'`).toContain('{m}')
      expect(tpl, `'${code}'`).toContain('{d}')
    }
  })
})
