import { answerReportQuestions } from '../../packages/core/src/report-answers.ts'
import { CAREER_FOCUS } from './career-focus.ts'
import type { PreviewKind } from './personal-products.ts'
import { previewProduct, buyerQuestionTitles } from './personal-products.ts'
import { productQuestions } from './product-questions.ts'
import type { PreviewDraft } from '../utils/preview-draft.ts'
import { normalizePreviewBirth } from '../utils/preview-draft.ts'
import { calculateSaju } from '@orrery/core/saju'
import { buildCategoryReading } from './category-readings.ts'
import type { ReportChapter } from './complete-reading.ts'
import { plainReadingText } from './reading-text.ts'
import { nextTwelveMonthWindow, type CalendarWindow } from './calendar-window.ts'

const PREVIEW_PERCENT = 20

export interface PersonalPreview {
  title: string
  subjects: { label: string; birthSummary: string; dayMaster: string; pillarSummary: string[] }[]
  headline: ''
  brief: null
  applications: never[]
  summary: never[]
  excerpts: { id: string; title: string; icon: string; lead: string; paragraphs: never[]; evidence: never[] }[]
  contents: { id: string; title: string }[]
  monthly: never[]
  needsPartner: boolean
  forecastWindow?: CalendarWindow
  extras: null
}

type AnswerPassage = { id: string; title: string; text: string }

function words(text: string) { return text.trim().split(/\s+/).filter(Boolean) }

// Never sell a conclusion by cutting it in half or dropping its qualification.
function fitPassage(text: string, limit: number) {
  const tokens = words(text)
  if (tokens.length <= limit) return tokens.join(' ')
  const candidate = tokens.slice(0, limit).join(' ')
  const ends = [...candidate.matchAll(/[.!?][”"’]?(?=\s|$)/gu)]
  const last = ends.at(-1)
  return last ? candidate.slice(0, last.index! + last[0].length) : ''
}

function fromChapters(kind: PreviewKind, chapters: ReportChapter[]): AnswerPassage[] {
  return productQuestions(kind).map((question, index) => {
    const source = question.answerSource.split('.').at(-1)
    const chapter = chapters.find(item => item.id === source || item.id === question.id) ?? chapters[index]
    const text = chapter ? [chapter.lead, ...chapter.paragraphs].filter(Boolean).join('\n\n') : ''
    return { id: question.id, title: question.title, text }
  }).filter(item => item.text.trim().length > 0)
}

/** Compose locally from the official answers in PDF order. No paid report,
 * customer identification or supporting appendix is returned to the page. */
function selectedExcerpts(kind: PreviewKind, draft: PreviewDraft, referenceYear: number, forecastWindow?: CalendarWindow) {
  const first = normalizePreviewBirth(draft.first)
  if (!first) return []
  const firstChart = calculateSaju(first)
  const second = kind === 'compatibility' || kind === 'bundle' ? normalizePreviewBirth(draft.second) : undefined
  if ((kind === 'compatibility' || kind === 'bundle') && !second) return []
  let passages: AnswerPassage[]
  let alternate: Map<string, string> | undefined
  if (kind === 'love') {
    passages = fromChapters(kind, buildCategoryReading(kind, firstChart, { year: draft.year ?? referenceYear + 1 }).chapters)
  } else {
    const options = {
      referenceYear,
      ...(second ? { second: calculateSaju(second) } : {}),
      ...(forecastWindow ? { periodStart: forecastWindow.start, periodTimezone: forecastWindow.timezone } : {}),
    }
    const answers = answerReportQuestions(kind, firstChart, options)
    // Before checkout we cannot know whether the independent audit will exclude
    // the hour. For hour-sensitive passages keep only the common, complete sentences.
    if (!first.unknownTime && (kind === 'career' || kind === 'business' || kind === 'complete' || kind === 'year')) {
      const withoutHour = calculateSaju({ ...first, unknownTime: true })
      if ([1, 2, 3].every(i => withoutHour.pillars[i].pillar.ganzi === firstChart.pillars[i].pillar.ganzi)) {
        const fallback = answerReportQuestions(kind, { ...withoutHour, daewoon: [] }, options)
        alternate = new Map(fallback.map(q => [q.id, plainReadingText([q.answer, q.explanation, q.practicalCheck].filter(Boolean).join(' '))]))
      }
    }
    const preferred = kind === 'career' && draft.careerFocus ? CAREER_FOCUS[draft.careerFocus].questionId : undefined
    const ordered = preferred ? [...answers.filter(item => item.id === preferred), ...answers.filter(item => item.id !== preferred)] : answers
    passages = ordered.map(({ id, question, answer, explanation, practicalCheck }) => ({
      id, title: question, text: plainReadingText([answer, explanation, practicalCheck].filter(Boolean).join(' ')),
    }))
  }

  // Some paid questions intentionally point to the same shared chapter; show its answer once in the preview.
  passages = passages.filter((item, index, all) => all.findIndex(candidate => candidate.text.trim() === item.text.trim()) === index)
  const totalWords = passages.reduce((sum, item) => sum + words(item.text).length, 0)
  if (!totalWords) return []
  const shorter = alternate ? Math.min(totalWords, [...alternate.values()].reduce((sum, text) => sum + words(text).length, 0)) : totalWords
  let remaining = Math.max(1, Math.floor(shorter * PREVIEW_PERCENT / 100))
  const excerpt: PersonalPreview['excerpts'] = []
  const icon = previewProduct(kind).icon
  for (const passage of passages) {
    if (remaining <= 0) break
    const passageWords = words(passage.text).length
    const verifiedVariant = alternate?.get(passage.id)
    let limit = remaining
    if (verifiedVariant && verifiedVariant !== passage.text) {
      const full = words(passage.text), other = words(verifiedVariant)
      const divergence = full.findIndex((word, i) => word !== other[i])
      if (divergence >= 0) limit = Math.min(limit, divergence)
    }
    const lead = fitPassage(passage.text, limit)
    // If the first conclusion itself needs the hour, use another stable answer.
    if (!lead && limit < remaining) continue
    if (!lead) break
    const shownWords = words(lead).length
    excerpt.push({ id: passage.id, title: passage.title, icon, lead, paragraphs: [], evidence: [] })
    remaining -= shownWords
    if (shownWords < passageWords) break
  }
  return excerpt
}

/** Calculate report passages on the device; no birth details are sent to a server. */
export function buildPersonalPreview(kind: PreviewKind, draft: PreviewDraft, now = new Date(), browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone): PersonalPreview {
  const first = normalizePreviewBirth(draft.first)
  if (!first) throw new Error('Valid birth details and a birthplace time zone are needed')
  if ((kind === 'compatibility' || kind === 'bundle') && !normalizePreviewBirth(draft.second)) {
    return { title: previewProduct(kind).title, subjects: [], headline: '', brief: null, applications: [], summary: [], excerpts: [], contents: [], monthly: [], needsPartner: true, extras: null }
  }
  // Annual previews follow the exact same next-full-month rule as new paid orders.
  // A saved draft's legacy year must never override the current rolling window.
  const forecastWindow = kind === 'year' || kind === 'bundle' ? nextTwelveMonthWindow(now, browserTimezone) : undefined
  return {
    title: previewProduct(kind).title,
    subjects: [],
    headline: '',
    brief: null,
    applications: [],
    summary: [],
    excerpts: selectedExcerpts(kind, draft, now.getUTCFullYear(), forecastWindow),
    ...(forecastWindow ? { forecastWindow } : {}),
    contents: buyerQuestionTitles(kind).map((title, index) => ({ id: `question-${index + 1}`, title })),
    monthly: [],
    needsPartner: false,
    extras: null,
  }
}

/** Export only the 20% answer excerpt and question titles; full answers remain with the paid report. */
export function personalPreviewText(preview: PersonalPreview): string {
  if (preview.needsPartner || preview.excerpts.length === 0) throw new Error('Complete the birth details before saving a preview')
  return plainReadingText([
    'THE FATE KEY · FREE PERSONAL PREVIEW', preview.title,
    'This is not an issued paid report.',
    'This preview is calculated from your chart on this device. It shows up to 20% of the answers, ending at a complete sentence.',
    ...preview.excerpts.flatMap(section => [section.title, section.lead]),
    'Questions covered in the full report',
    ...preview.contents.map((item, index) => `${index + 1}. ${item.title}`),
    'The full report includes all the answers and their supporting details.',
  ].join('\n\n'))
}
