import { CAREER_FOCUS, type CareerFocus } from './career-focus.ts'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CATEGORY_SCENARIOS } from './category-catalog.ts'
import { buildPersonalPreview } from './personal-preview.ts'
import { PREVIEW_KINDS, previewHash, previewProduct, resolvePreviewKind } from './personal-products.ts'
import { normalizePreviewBirth, parsePreviewDraft, PREVIEW_STORAGE_KEY, readPreviewDraft, savePreviewDraft } from '../utils/preview-draft.ts'
import { resolveReportRoute } from '../utils/report-route.ts'

const [a, b] = [CATEGORY_SCENARIOS[0].first, CATEGORY_SCENARIOS[0].second]
const other = CATEGORY_SCENARIOS[1]
afterEach(() => vi.unstubAllGlobals())

describe('Personal preview input and draft integrity', () => {
  it('requires real coordinates and a valid explicit overseas time zone', () => {
    expect(normalizePreviewBirth(a)?.timezone).toBe('America/New_York')
    for (const invalid of [
      { ...a, timezone: undefined }, { ...a, timezone: 'Not/A_Zone' },
      { ...a, latitude: undefined }, { ...a, latitude: 91 },
      { ...a, longitude: Number.NaN }, { ...a, month: 2, day: 30 },
      { ...a, hour: 24 }, { ...a, minute: 60 }, { ...a, unknownTime: 'false' },
    ]) expect(normalizePreviewBirth(invalid)).toBeUndefined()
  })

  it('drops purchase flags and unrelated fields from untrusted browser storage', () => {
    const draft = parsePreviewDraft(JSON.stringify({
      first: { ...a, paid: true, role: 'admin' }, second: b, year: 2030,
      paymentStatus: 'paid', sessionId: 'made-up-checkout', fullText: 'forged report',
    }))
    expect(draft.first).toEqual(normalizePreviewBirth(a))
    expect(draft.second).toEqual(normalizePreviewBirth(b))
    expect(draft.year).toBe(2030)
    expect(JSON.stringify(draft)).not.toMatch(/paid|admin|paymentStatus|sessionId|fullText/)
  })

  it('discards corrupted drafts and years before either person was born', () => {
    for (const raw of [null, '{broken', 'null', '{}', 'x'.repeat(5001)]) expect(parsePreviewDraft(raw)).toEqual({})
    expect(parsePreviewDraft(JSON.stringify({ second: b }))).toEqual({})
    expect(parsePreviewDraft(JSON.stringify({ first: a, second: b, year: 1999 })).year).toBeUndefined()
  })

  it('stores only canonical birth data and tolerates disabled browser storage', () => {
    const values = new Map<string, string>()
    vi.stubGlobal('sessionStorage', { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) })
    savePreviewDraft({ first: a, second: b, year: 2030 })
    expect(values.size).toBe(1)
    expect(values.has(PREVIEW_STORAGE_KEY)).toBe(true)
    expect(readPreviewDraft()).toEqual(parsePreviewDraft(values.get(PREVIEW_STORAGE_KEY)!))
    savePreviewDraft({ first: other.first })
    expect(readPreviewDraft().second).toBeUndefined()
    vi.stubGlobal('sessionStorage', { getItem: () => { throw new Error('disabled') }, setItem: () => { throw new Error('disabled') } })
    expect(readPreviewDraft()).toEqual({})
    expect(() => savePreviewDraft({ first: a })).not.toThrow()
  })
})

describe('Personal previews use the supplied people, not fictional samples', () => {
  it('keeps only generic example wording across all seven categories', () => {
    for (const kind of PREVIEW_KINDS) {
      const first = buildPersonalPreview(kind, { first: a, second: b, year: 2030 })
      const second = buildPersonalPreview(kind, { first: other.first, second: other.second, year: 2030 })
      expect(first.needsPartner).toBe(false)
      expect(JSON.stringify(first.excerpts)).toBe(JSON.stringify(second.excerpts))
      expect(first.subjects).toEqual([])
      expect(JSON.stringify(first)).not.toMatch(/undefined|NaN|\[object Object\]/)
    }
  })

  it('requires the second actual birth input for compatibility and bundles', () => {
    for (const kind of ['compatibility', 'bundle'] as const) {
      const preview = buildPersonalPreview(kind, { first: a })
      expect(preview.needsPartner).toBe(true)
      expect(preview.subjects).toHaveLength(0)
      expect(preview.excerpts).toEqual([])
      expect(preview.contents).toEqual([])
      const withPartner = buildPersonalPreview(kind, { first: a, second: b })
      expect(withPartner.subjects).toHaveLength(0)
      const changedPartner = buildPersonalPreview(kind, { first: a, second: { ...b, day: b.day + 1 } })
      expect(JSON.stringify(withPartner.excerpts)).toBe(JSON.stringify(changedPartner.excerpts))
    }
  })

  it('does not expose personal interpretations, regardless of entered birth time', () => {
    for (const kind of PREVIEW_KINDS) {
      const draft = { first: { ...a, unknownTime: true }, second: { ...b, unknownTime: true }, year: 2030 }
      const changed = { ...draft, first: { ...draft.first, hour: 21, minute: 57 }, second: { ...draft.second, hour: 5, minute: 11 } }
      expect(buildPersonalPreview(kind, changed)).toEqual(buildPersonalPreview(kind, draft))
    }
  })

  it('exposes only generic sample wording and question titles, without calculated paid text', () => {
    for (const kind of PREVIEW_KINDS) {
      const preview = buildPersonalPreview(kind, { first: a, second: b, year: 2030 })
      expect(preview.excerpts).toHaveLength(1)
      for (const section of preview.excerpts) {
        expect(section.paragraphs).toHaveLength(0)
        expect(section.evidence).toHaveLength(0)
        expect(section).not.toHaveProperty('tryThis')
        expect(section).not.toHaveProperty('guidance')
        expect(section.lead.length).toBeLessThanOrEqual(145)
      }
      for (const name of ['fullText', 'periods', 'actionPlan', 'methods', 'paid', 'receipt']) expect(preview).not.toHaveProperty(name)
      expect(preview.contents).toHaveLength(previewProduct(kind).questions)
      expect(preview.contents.every(item => item.title.trim().endsWith('?'))).toBe(true)
    }
    const preview = buildPersonalPreview('complete', { first: a })
    expect(JSON.stringify(preview)).not.toMatch(/From the chart:|Your Answer:|Hidden insight|January|March/)
  })

  it('does not include calculated month-by-month answers in the free preview', () => {
    const first = buildPersonalPreview('year', { first: a, year: 2030, periodStart: '2030-01' })
    const second = buildPersonalPreview('year', { first: a, year: 2031, periodStart: '2031-01' })
    expect(first.title).toBe('Your Next 12 Months')
    expect(first.monthly).toHaveLength(0)
    expect(first.monthly.some(month => 'paragraphs' in month)).toBe(false)
    expect(first.monthly).toEqual(second.monthly)
    expect(() => buildPersonalPreview('complete', {})).toThrow(/birth details/)
  })
})

describe('Preview navigation', () => {
  it('keeps all seven personal routes separate from full public examples', () => {
    for (const kind of PREVIEW_KINDS) {
      const hash = previewHash(kind)
      expect(resolvePreviewKind(hash)).toBe(kind)
      expect(resolveReportRoute(hash)).toBe('personal-preview')
      expect(resolvePreviewKind(previewProduct(kind).sample)).toBeUndefined()
      expect(resolveReportRoute(previewProduct(kind).sample)).not.toBe('personal-preview')
    }
    for (const hash of ['#my-report-made-up', '#my-report-', '#my-report-career-extra', '#reports']) expect(resolvePreviewKind(hash)).toBeUndefined()
  })
})

describe('Career priority selection', () => {
  it('preserves supported choices in the draft and opens the matching answer', () => {
    const original = buildPersonalPreview('career', { first: a })
    for (const focus of Object.keys(CAREER_FOCUS) as CareerFocus[]) {
      const draft = parsePreviewDraft(JSON.stringify({ first: a, careerFocus: focus }))
      expect(draft.careerFocus).toBe(focus)
      const preview = buildPersonalPreview('career', draft)
      expect(preview.excerpts[0].id).toBe(CAREER_FOCUS[focus].questionId)
      expect(preview.contents).toEqual(original.contents)
      expect(preview.contents).toHaveLength(7)
      expect(preview.excerpts[0].lead).not.toMatch(/Direct answer:|undefined/i)
    }
    const skipped = parsePreviewDraft(JSON.stringify({ first: a, careerFocus: 'skip' }))
    expect(skipped.careerFocus).toBeUndefined()
    expect(buildPersonalPreview('career', skipped)).toEqual(original)
  })
})
