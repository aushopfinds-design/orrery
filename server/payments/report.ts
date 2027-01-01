import { FEATURED_QUESTION, featuredAnswerBasis, hasFeaturedQuestion } from '../../packages/core/src/report/featured-answer.ts'
import { CAREER_FOCUS, type CareerFocus } from '../../src/report/career-focus.ts'
import { customerDeliveryText } from '../../src/report/customer-delivery.ts'
import { reportReference } from '../../src/report/report-reference.ts'
import type { ReportCertificate } from '../../src/report/report-reference.ts'
import sharp from 'sharp'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import DestinyCardArtwork from '../../src/components/report/destiny-card-artwork.ts'
import { readFile } from 'node:fs/promises'
import { PDFDocument, PDFName, PDFNumber, PDFNull, PDFString, rgb, StandardFonts, pushGraphicsState, popGraphicsState, rectangle, clip, endPath } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import { buildCompleteReading, REPORT_EDITION } from '../../packages/core/src/report/complete-reading.ts'
import { buildBundleReading, buildCategoryReading } from '../../packages/core/src/report/category-readings.ts'
import { buildDestinyCard, cardTextLines } from '../../src/report/destiny-card.ts'
import { plainReadingText, readingTextParts } from '../../src/report/reading-text.ts'
import { previewProduct } from '../../src/report/personal-products.ts'
import { careerMoneyChartData } from '../../src/report/career-money-charts.ts'
import type { OrderInput } from './input.ts'
import { verifiedReportChart } from './independent-audit.ts'
import { applyBuyerQuestions } from '../../packages/core/src/report/buyer-outline.ts'
import { productQuestions } from '../../src/report/product-questions.ts'
import { inspectReport } from '../../src/lib/report-quality-gate.ts'
import { buildAnswerProvenance, buildCollectionAnswerProvenance, type AnswerProvenance } from '../../src/report/answer-provenance.ts'
import type { CalculationVerification } from '../../src/report/independent-personalization.ts'

export interface BuyerReport {
  title: string
  reference?: string
  certificates?: ReportCertificate[]
  recipientName?: string
  kind: OrderInput['kind']
  edition: string
  issuedAt: string
  text: string
  emphasis?: string[]
  documents: string[]
  cards: ReturnType<typeof buildDestinyCard>[]
  pdf: string
  featuredBasis?: { questionId: string; text: string }
  nextSteps?: { label: string; text: string }[]
  careerFocus?: CareerFocus
  careerCharts?: ReturnType<typeof careerMoneyChartData>
  /** Internal delivery audit only; never presented as an objective accuracy guarantee. */
  qualityAudit?: ReturnType<typeof inspectReport>
  /** Internal structured provenance, encrypted with the stored order artifact; never sent to customers. */
  answerProvenance?: AnswerProvenance[]
  /** Independent pillar comparison only; does not certify narrative accuracy. */
  calculationVerification?: CalculationVerification
}
let fontBytes: Promise<Buffer> | undefined
let artworkBytes: Promise<Buffer> | undefined
let cardArtData: Promise<string> | undefined
let cardKeyData: Promise<string> | undefined

export class ReportQualityGateError extends Error {
  readonly code: 'report_quality_gate_failed' | 'report_quality_gate_unavailable'
  constructor(code: 'report_quality_gate_failed' | 'report_quality_gate_unavailable') {
    super(code)
    this.name = 'ReportQualityGateError'
    this.code = code
  }
}

type PdfAnswerSummary = { id: string; title: string; answer: string; practicalCheck?: string }

/** Extract only first-answer text that already exists in the paid report. */
function pdfAnswerSummaries(report: BuyerReport): PdfAnswerSummary[] {
  const definitions = productQuestions(report.kind)
  const byTitle = new Map(definitions.map(question => [question.title, question]))
  const blocks = report.text.split(/\n\s*\n/).map(block => block.trim()).filter(Boolean)
  const found = new Map<string, PdfAnswerSummary>()
  const answerLabels = /^(?:Your Answer|Answer|Answer detail|What This Means for You|Important Timing|Bottom Line|Practical point|Main caution):\s*/i
  for (let index = 0; index < blocks.length; index++) {
    const match = /^Question:\s*(.+)$/i.exec(blocks[index])
    if (!match) continue
    const definition = byTitle.get(match[1].trim())
    if (!definition) continue
    for (let next = index + 1; next < blocks.length; next++) {
      const block = blocks[next]
      if (/^(?:Question:|\d{2} [·-]|THE FATE KEY · |Your Included Reports$|Calculation notes$|Chart evidence for these answers$)/.test(block)) break
      const answer = answerLabels.exec(block)
      if (!answer) continue
      const text = block.slice(answer[0].length).replace(/\*\*/g, '').trim()
      const sentence = text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text
      if (sentence) {
        const checkIndex = /^What This Means for You:/i.test(blocks[next + 1] ?? '') ? next + 2 : next + 1
        const practicalCheck = /^Practical Check:\s*(\S.*)$/i.exec(blocks[checkIndex] ?? '')?.[1]
        found.set(definition.id, { id: definition.id, title: definition.title, answer: sentence, ...(practicalCheck ? { practicalCheck } : {}) })
      }
      break
    }
  }
  return definitions.flatMap(question => found.has(question.id) ? [found.get(question.id)!] : [])
}

const SUMMARY_ROLES: Record<BuyerReport['kind'], { glance: string[] }> = {
  complete: { glance: ['personality', 'career', 'money', 'love'] },
  career: { glance: ['two-work-layers', 'proof-of-skill', 'money-commitments', 'work-chapters'] },
  compatibility: { glance: ['two-directions', 'q-love-language', 'chart-patterns', 'support-each-other'] },
  year: { glance: ['annual-theme', 'annual-work', 'annual-money', 'annual-connections'] },
  business: { glance: ['founder-style', 'offer-test', 'team-decisions', 'business-chapters'] },
  wellbeing: { glance: ['everyday-pace', 'visible-elements', 'support-and-space', 'balance-week'] },
  love: { glance: ['love-style', 'love-needs', 'love-attraction', 'love-patterns'] },
  bundle: { glance: ['collection-q1', 'collection-q4', 'collection-q7'] },
}

/** End with concrete actions from this buyer's chart, not a second copy of the opening answers. */
const NEXT_STEP_ROLES: Record<BuyerReport['kind'], readonly [string, string][]> = {
  complete: [['Work', 'career'], ['Money', 'money'], ['Relationships', 'love'], ['Personal direction', 'personality']],
  career: [['Work fit', 'two-work-layers'], ['Earnings', 'money-commitments'], ['Next move', 'career-plan'], ['Proof of skill', 'proof-of-skill']],
  compatibility: [['Communication', 'love-language'], ['Shared routines', 'shared-week'], ['Handling friction', 'support-each-other'], ['Relationship needs', 'chart-patterns']],
  year: [['Work priority', 'annual-theme'], ['Money', 'annual-money'], ['Relationships', 'annual-connections'], ['Work decisions', 'annual-work']],
  business: [['Offer', 'offer-test'], ['Working with others', 'team-decisions'], ['Capacity', 'delivery-capacity'], ['Growth', 'business-plan']],
  wellbeing: [['Under pressure', 'workload-rhythm'], ['Support', 'support-and-space'], ['Boundaries', 'balance-week'], ['Daily pace', 'everyday-pace']],
  love: [['Relationships', 'love-needs'], ['Handling friction', 'love-friction'], ['Your next step', 'love-outlook']],
  bundle: [['Work', 'two-work-layers'], ['Money', 'money-commitments'], ['Relationships', 'love-needs'], ['Year ahead', 'annual-theme']],
}
function nextSteps(chapters: { id: string; tryThis: string }[], kind: BuyerReport['kind']) {
  const actions = new Map(chapters.map(chapter => [chapter.id, chapter.tryThis]))
  const seen = new Set<string>()
  return NEXT_STEP_ROLES[kind].flatMap(([label, id]) => {
    const text = plainReadingText(actions.get(id) ?? '').trim()
    const key = text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    if (!text || seen.has(key) || /^(Compare the stated pattern|Use the visible count)/i.test(text)) return []
    seen.add(key)
    return [{label, text}]
  }).slice(0, 3)
}
function displayRecipient(value?: string) {
  const name = value?.trim().normalize('NFC')
  return name && /\p{L}/u.test(name) && /^[\p{L}\p{M} .’'-]+$/u.test(name) ? name : undefined
}

function firstSentence(value: string): string {
  return value.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? value
}

/** Keep authored emphasis even though the saved plain-text report omits Markdown. */
export function reportEmphasis(source: unknown): string[] {
  const phrases = new Set<string>()
  const visit = (value: unknown, key = '') => {
    if (typeof value === 'string') {
      for (const part of readingTextParts(value)) if (part.bold) phrases.add(part.text)
      if (key === 'tryThis' || key === 'firstStep') phrases.add(plainReadingText(value))
    } else if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) visit(v, k)
    }
  }
  visit(source)
  return [...phrases].filter(x => x.length >= 6 && x.length <= 240)
}
/** All report content is calculated from the encrypted order, never from the return URL. */
async function prepareReport(input: OrderInput, orderId: string, referenceYear: number, mode: 'test' | 'live'): Promise<{ report: BuyerReport; source: unknown }> {
  const [first, second] = await Promise.all([verifiedReportChart(input.first), input.second ? verifiedReportChart(input.second) : undefined])
  const a = first.chart, b = second?.chart
  const calculationVerification = first.verification
  const calculationVerified = calculationVerification.status === 'verified' && (!second || second.verification.status === 'verified')
  let text: string, documents: string[], source: unknown, answerProvenance: AnswerProvenance[] | undefined
  let careerCharts: ReturnType<typeof careerMoneyChartData> | undefined
  let steps: BuyerReport['nextSteps']
  if (input.kind === 'complete') {
    const reading = buildCompleteReading(a, referenceYear, first.audit)
    steps = nextSteps(reading.chapters, input.kind)
    answerProvenance = buildAnswerProvenance('complete', reading.chapters)
    source = reading; documents = [previewProduct('complete').title]; text = applyBuyerQuestions(reading.fullText.replace('THE FATE KEY · ' + reading.title + '\n\n', 'THE FATE KEY · ' + documents[0] + '\n\n'), 'complete', reading.chapters, reading.periods, 'standalone', [], Object.fromEntries(productQuestions('complete').map(question => [question.id, question.title])))
  } else if (input.kind === 'bundle') {
    if (!b) throw new Error('Missing second chart')
    const reading = buildBundleReading(a, b, Number(input.periodStart?.slice(0, 4) ?? input.year!), referenceYear, input.periodStart, input.periodTimezone)
    steps = nextSteps([...reading.career.chapters, ...reading.love.chapters, ...reading.annual.chapters], input.kind)
    const chapter = (chapters: typeof reading.complete.chapters, id: string) => {
      const found = chapters.find(item => item.id === id)
      if (!found) throw new Error(`Missing collection answer source: ${id}`)
      return found
    }
    answerProvenance = buildCollectionAnswerProvenance([
      { questionId: 'collection-q1', sourceChapterId: 'complete.personality', ruleId: 'product07.three-core-destiny-insights.v1', chapters: [chapter(reading.complete.chapters, 'personality'), chapter(reading.career.chapters, 'two-work-layers'), chapter(reading.love.chapters, 'love-needs')] },
      { questionId: 'collection-q2', sourceChapterId: 'career.two-work-layers', ruleId: 'product07.principal-life-opportunity.v1', chapters: [chapter(reading.career.chapters, 'two-work-layers')] },
      { questionId: 'collection-q3', sourceChapterId: 'complete.life-challenges', ruleId: 'product07.main-personal-challenge.v1', chapters: [chapter(reading.complete.chapters, 'life-challenges')] },
      { questionId: 'collection-q4', sourceChapterId: 'career.money-commitments', ruleId: 'product07.cross-domain-life-connection.v1', chapters: [chapter(reading.career.chapters, 'two-work-layers'), chapter(reading.career.chapters, 'money-commitments'), chapter(reading.love.chapters, 'love-needs')] },
      { questionId: 'collection-q5', sourceChapterId: 'complete.personality', ruleId: 'product07.recurring-life-pattern.v1', chapters: [chapter(reading.complete.chapters, 'personality')] },
      { questionId: 'collection-q6', sourceChapterId: 'complete.patterns', ruleId: 'product07.verified-important-years.v1', chapters: [chapter(reading.complete.chapters, 'patterns')] },
      { questionId: 'collection-q7', sourceChapterId: 'annual.annual-theme', ruleId: 'product07.verified-three-year-priority.v1', chapters: [chapter(reading.annual.chapters, 'annual-theme')] },
      { questionId: 'collection-q8', sourceChapterId: 'complete.social', ruleId: 'product07.underrecognized-potential.v1', chapters: [chapter(reading.complete.chapters, 'social')] },
      { questionId: 'collection-q9', sourceChapterId: 'complete.personality', ruleId: 'product07.fulfillment-conditions.v2', chapters: [chapter(reading.compatibility.chapters, 'two-styles'), chapter(reading.complete.chapters, 'personality'), chapter(reading.career.chapters, 'two-work-layers'), chapter(reading.love.chapters, 'love-needs')] },
      { questionId: 'collection-q10', sourceChapterId: 'complete.personality', ruleId: 'product07.personal-final-message.v1', chapters: [chapter(reading.complete.chapters, 'personality'), chapter(reading.career.chapters, 'two-work-layers'), chapter(reading.love.chapters, 'love-needs')] },
    ]).map(trace => {
      const definition = productQuestions('bundle').find(question => question.id === trace.questionId)
      if (!definition) throw new Error(`Missing Product 07 answer role for ${trace.questionId}`)
      return { ...trace, answerType: definition.answerRole }
    })
    source = reading
    documents = [previewProduct('bundle').title]
    text = reading.fullText.replace('THE FATE KEY · ' + reading.title + '\n\n', 'THE FATE KEY · ' + documents[0] + '\n\n')
  } else {
    const reading = buildCategoryReading(input.kind, a, { second: b, year: Number(input.periodStart?.slice(0, 4) ?? input.year ?? referenceYear), ...(input.periodStart ? { periodStart: input.periodStart } : {}), ...(input.periodTimezone ? { periodTimezone: input.periodTimezone } : {}) })
    steps = nextSteps(reading.chapters, input.kind)
    if (input.kind === 'career') careerCharts = careerMoneyChartData(a, referenceYear)
    answerProvenance = buildAnswerProvenance(input.kind, reading.chapters)
    source = reading; documents = [previewProduct(input.kind).title]; text = applyBuyerQuestions(reading.fullText.replace('THE FATE KEY · ' + reading.title + '\n\n', 'THE FATE KEY · ' + documents[0] + '\n\n'), input.kind, reading.chapters, [], 'standalone', careerCharts?.years, Object.fromEntries(productQuestions(input.kind).map(question => [question.id, question.title])))
  }
  const certificates = documents.map((title,index) => ({ title, number: reportReference(orderId, referenceYear, input.kind === 'bundle' ? 5 : index + 1) }))
  const reference = input.kind === 'bundle' ? reportReference(orderId, referenceYear, 0) : certificates[0].number
  for (const certificate of certificates) {
    const heading = 'THE FATE KEY · ' + certificate.title
    text = text.replace(heading + '\n\n', heading + '\n\nReport ID: ' + certificate.number + '\n\n')
  }
  if (input.kind === 'bundle') text = text.replace('THE FATE KEY · ' + documents[0] + '\n\n', 'THE FATE KEY · ' + documents[0] + '\n\nCollection ID: ' + reference + '\n\nReport ID: ' + certificates[0].number + '\n\n')
  const recipientName = displayRecipient(input.recipientName)
  const report: BuyerReport = {
    title: previewProduct(input.kind).title, kind: input.kind, edition: REPORT_EDITION, reference, certificates,
    ...(recipientName ? { recipientName } : {}), ...(steps?.length ? { nextSteps: steps } : {}),
    issuedAt: new Date().toISOString(), text: customerDeliveryText(plainReadingText(text).replaceAll('Person A', 'You').replaceAll('Person B', 'Your partner'), input.kind !== 'career' && input.kind !== 'bundle'), emphasis: reportEmphasis(source), documents,
    cards: [buildDestinyCard(input.first, recipientName ?? ''), ...(input.second ? [buildDestinyCard(input.second, 'Your partner')] : [])], pdf: '',
    ...(hasFeaturedQuestion(input.kind) ? { featuredBasis: {
      questionId: FEATURED_QUESTION[input.kind],
      text: featuredAnswerBasis(input.kind, a, Number(input.periodStart?.slice(0, 4) ?? input.year ?? referenceYear), b),
    } } : {}),
    ...(input.kind === 'career' && input.careerFocus ? { careerFocus: input.careerFocus } : {}),
    ...(careerCharts ? { careerCharts } : {}),
    ...(answerProvenance ? { answerProvenance } : {}),
    ...(calculationVerification ? { calculationVerification } : {}),
  }
  // Sandbox reports remain renderable for QA. Paid live delivery fails closed
  // until the structural gate reaches 95 and no human-review flag remains.
  try {
    const questionDefinitions = productQuestions(input.kind)
    const questionTexts = questionDefinitions.map(question => question.title)
    const expected = [...questionTexts]
    const matches = [...report.text.matchAll(/(?:^|\n)Question: ([^\n]+)\n/g)]
    const answerLabel = /^(?:Your Answer|Answer|Answer detail|What This Means for You|Important Timing|Bottom Line|Practical Check|Practical point|Main caution):\s*/i
    const sections = matches.map((match, index) => {
      const raw = report.text.slice(match.index! + match[0].length, matches[index + 1]?.index ?? report.text.length)
      const blocks: string[] = []
      for (const block of raw.split(/\n\s*\n/).map(value => value.trim()).filter(Boolean)) {
        if (!answerLabel.test(block)) break
        blocks.push(block.replace(answerLabel, ''))
      }
      return { question: match[1].trim(), answer: blocks.join('\n\n') }
    })
    const audit = inspectReport({
      productId: input.kind, expectedQuestions: expected,
      expectedQuestionIds: questionDefinitions.map(question => question.id),
      questions: sections.map(section => ({
        ...section,
        questionId: questionDefinitions.find(question => question.title === section.question)?.id ?? section.question,
      })),
      birthTimeKnown: !a.input.unknownTime && (!b || !b.input.unknownTime),
      usesHourPillar: (Boolean(a.input.unknownTime) || Boolean(b?.input.unknownTime)) && sections.some(section =>
        /\b(?:hour pillar|hour stem|hour branch|birth-hour marker|hour sign)\b/i.test(section.answer)),
      calculationVerified,
      ...(input.kind === 'complete' ? { calculationVerification: calculationVerification?.status ?? 'unavailable' } : {}),
      provenance: report.answerProvenance,
    })
    if (mode === 'test') report.qualityAudit = audit
    // Log codes only: do not log customer names, birth details or report content.
    console.info('report_quality_diagnostic', {
      orderId, kind: input.kind, mode, score: audit.score,
      passed: audit.passed, requiresHumanReview: audit.requiresHumanReview,
      findingCodes: [...new Set(audit.findings.map(finding => finding.code))],
      ...(input.kind === 'complete' ? { calculationVerification: calculationVerification?.status ?? 'unavailable' } : {}),
    })
    if (mode === 'live' && (!audit.passed || audit.requiresHumanReview)) {
      throw new ReportQualityGateError('report_quality_gate_failed')
    }
  } catch (error) {
    if (error instanceof ReportQualityGateError) throw error
    console.warn('report_quality_diagnostic_unavailable', { orderId, kind: input.kind, mode })
    if (mode === 'live') throw new ReportQualityGateError('report_quality_gate_unavailable')
  }
  return { report, source }
}

export async function validateLiveReport(input: OrderInput, orderId: string, referenceYear: number) {
  await prepareReport(input, orderId, referenceYear, 'live')
}

export async function issueReport(input: OrderInput, orderId: string, referenceYear: number, mode: 'test' | 'live' = 'test'): Promise<BuyerReport> {
  const { report, source } = await prepareReport(input, orderId, referenceYear, mode)
  const pdf = await reportPdf(report, reportEmphasis(source), mode)
  report.pdf = Buffer.from(pdf).toString('base64')
  return report
}

async function reportPdf(report: BuyerReport, emphasis: string[], mode: 'test' | 'live') {
  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  fontBytes ??= readFile(new URL('./assets/NotoSansSC-Report.ttf', import.meta.url))
  const font = await pdf.embedFont(await fontBytes, { subset: true })
  const englishRegular = await pdf.embedFont(await readFile(new URL('./assets/NotoSans-Report-Regular.ttf', import.meta.url)), { subset: true })
  const englishBold = await pdf.embedFont(await readFile(new URL('./assets/NotoSans-Report-Bold.ttf', import.meta.url)), { subset: true })
  artworkBytes ??= readFile(new URL('./assets/HomepageArtwork.jpg', import.meta.url))
  const artwork = await pdf.embedJpg(await artworkBytes)
  const letterStationery = await pdf.embedJpg(await readFile(new URL('./assets/fate-letter-stationery.jpg', import.meta.url)))
  const envelopeCover = await pdf.embedJpg(await readFile(new URL('./assets/fate-letter-envelope-cover.jpg', import.meta.url)))
  const display = await pdf.embedFont(StandardFonts.TimesRoman)
  const zodiacFont = await pdf.embedFont(await readFile(new URL('./assets/DejaVu-Zodiac.ttf', import.meta.url)), { subset: true })
  pdf.setTitle(report.title + ' | THE FATE KEY')
  pdf.setAuthor('THE FATE KEY')
  pdf.setSubject((mode === 'test' ? 'Private Sandbox purchase report - ' : 'Purchased report - ') + report.edition + (report.reference ? ' | ' + report.reference : ''))
  const cjkSupported = new Set(font.getCharacterSet())
  const englishSupported = new Set(englishRegular.getCharacterSet())
  const boldSupported = new Set(englishBold.getCharacterSet())
  const zodiacSupported = new Set(zodiacFont.getCharacterSet())
  const supported = new Set([...cjkSupported, ...englishSupported, ...zodiacSupported])
  const faceFor = (character: string, bold = false) => {
    const code = character.codePointAt(0)!
    return bold && boldSupported.has(code) ? englishBold
      : englishSupported.has(code) ? englishRegular
      : zodiacSupported.has(code) ? zodiacFont : font
  }
  const clean = (text: string) => Array.from(text.normalize('NFC').replace(/\*\*/g, '').replace(/[‐-―]/g, '-').replace(/[‘’]/g, "'"))
    .map(c => supported.has(c.codePointAt(0)!) ? c : /\s/u.test(c) ? ' ' : '').join('')
  const shape = (text: string, bold = false) => {
    const result: {text: string; face: typeof font}[] = []
    for (const c of text) {
      const face = faceFor(c, bold), previous = result.at(-1)
      if (previous?.face === face) previous.text += c
      else result.push({text: c, face})
    }
    return result
  }
  const supportedName = (name?: string) => name && Array.from(name).every(c => supported.has(c.codePointAt(0)!)) ? name : undefined
  const fittedText = (text: string, x: number, yy: number, max: number, nominal: number, color: ReturnType<typeof rgb>, bold = false) => {
    const runs = shape(clean(text), bold)
    const unit = runs.reduce((w, run) => w + run.face.widthOfTextAtSize(run.text, 1), 0)
    if (!unit) return
    const size = Math.min(nominal, max / unit)
    let left = x - unit * size / 2
    for (const run of runs) {
      page.drawText(run.text, {x: left, y: yy, font: run.face, size, color})
      left += run.face.widthOfTextAtSize(run.text, size)
    }
  }
  const phrases = [...new Set(emphasis.map(clean))].sort((a, b) => b.length - a.length)
  const emphasisPattern = phrases.length ? new RegExp(phrases.map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g') : undefined
  const W = 595.28, H = 841.89
  // Moonlit Envelope (70%) + Antique Scroll Letter (30%): shared by every paid PDF.
  const night = rgb(.065, .092, .155), gold = rgb(.68, .54, .32), paper = rgb(.982, .963, .925)
  const headingInk = rgb(.43, .30, .15)
  const ink = rgb(.17, .20, .25), muted = rgb(.36, .38, .41)
  const parchmentEdge = rgb(.85, .79, .68)
  let page = pdf.addPage([W, H]), y = 748
  const tocRows: { label: string; page: ReturnType<typeof pdf.addPage>; bottom: number; top: number }[] = []
  const tocDestinations = new Map<string, { page: ReturnType<typeof pdf.addPage>; y: number }>()
  const questionTocRows: { id: string; page: ReturnType<typeof pdf.addPage>; bottom: number; top: number }[] = []
  const questionDestinations = new Map<string, { page: ReturnType<typeof pdf.addPage>; y: number }>()
  const questionDefinitions = productQuestions(report.kind)
  let tocRowsRemaining = 0
  const textX = 54, textWidth = W - 108
  const centre = (text: string, yy: number, size: number, color = gold, face = display) => {
    page.drawText(text, { x: (W - face.widthOfTextAtSize(text, size)) / 2, y: yy, size, font: face, color })
  }
  const frame = (dark = false) => {
    page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: dark ? night : paper })
    if (!dark) {
      page.drawImage(letterStationery, { x: 0, y: 0, width: W, height: H })
      return
    }
    // The dark cover is rendered from the supplied artwork below.
    if (!dark) {
      page.drawRectangle({ x: 0, y: H - 25, width: W, height: 25, color: night })
      page.drawRectangle({ x: 0, y: 0, width: W, height: 25, color: night })
      for (const [sx, sy, radius] of [[52, H - 12, 3], [W - 52, H - 12, 3], [W / 2, H - 13, 4], [65, 13, 2.5], [W - 65, 13, 2.5], [W / 2, 13, 4]] as const) {
        page.drawLine({ start: { x: sx - radius * 2, y: sy }, end: { x: sx + radius * 2, y: sy }, color: gold, thickness: .75 })
        page.drawLine({ start: { x: sx, y: sy - radius * 2 }, end: { x: sx, y: sy + radius * 2 }, color: gold, thickness: .75 })
        page.drawCircle({ x: sx, y: sy, size: 1.2, color: gold })
      }
      page.drawLine({ start: { x: 42, y: H - 46 }, end: { x: W - 42, y: H - 46 }, color: gold, thickness: .45, opacity: .6 })
      page.drawLine({ start: { x: 42, y: 46 }, end: { x: W - 42, y: 46 }, color: gold, thickness: .45, opacity: .6 })
    }
    page.drawRectangle({ x: 28, y: 28, width: W - 56, height: H - 56, borderColor: gold, borderWidth: .6 })
    page.drawRectangle({ x: 33, y: 33, width: W - 66, height: H - 66, borderColor: gold, borderWidth: .2 })
    if (!dark) {
      // Quiet antique-letter border, kept outside the body text safe area.
      page.drawRectangle({ x: 38, y: 38, width: W - 76, height: H - 76, borderColor: parchmentEdge, borderWidth: .4, borderOpacity: .7 })
      for (const side of [-1, 1]) {
        const cx = side < 0 ? 41 : W - 41
        for (const cy of [77, H - 77]) {
          page.drawCircle({ x: cx, y: cy, size: 9, borderColor: gold, borderWidth: .55, borderOpacity: .4 })
          page.drawCircle({ x: cx, y: cy, size: 3, color: gold, opacity: .24 })
        }
      }
    }
    if (!dark) {
      // Vector ornament remains faint behind type and crisp at print resolution.
      const star = (x: number, yy: number, r: number, opacity = .17) => {
        page.drawLine({ start: { x: x - r, y: yy }, end: { x: x + r, y: yy }, color: gold, thickness: .6, opacity })
        page.drawLine({ start: { x, y: yy - r }, end: { x, y: yy + r }, color: gold, thickness: .6, opacity })
        page.drawCircle({ x, y: yy, size: 1.1, color: gold, opacity })
      }
      for (const x of [43, W - 43]) {
        for (const yy of [92, H - 92]) {
          star(x, yy, 7, .72)
          for (const d of [-17, 17]) page.drawCircle({ x, y: yy + d, size: 2.4, borderColor: gold, borderWidth: .4, borderOpacity: .55 })
        }
        for (let yy = 138; yy < H - 130; yy += 71) {
          star(x, yy, 3.4, .52)
          page.drawCircle({ x, y: yy + 26, size: .65, color: gold, opacity: .48 })
        }
      }
      // Celestial detail stays in the outer margins; a central medallion
      // crossed body copy in narrow and mobile PDF viewers.
    }
  }
  const addPage = () => {
    page = pdf.addPage([W, H]); y = 620; frame()
  }
  const paragraph = (text: string, size = 12.4, color = ink, emphasise = false, compact = false, boldAll = false) => {
    const value = clean(text)
    const parts: { text: string; bold: boolean }[] = []
    let last = 0
    if (boldAll) {
      parts.push({ text: value, bold: true }); last = value.length
    } else if (emphasise && emphasisPattern) {
      emphasisPattern.lastIndex = 0
      for (const match of value.matchAll(emphasisPattern)) {
        if (match.index! > last) parts.push({ text: value.slice(last, match.index), bold: false })
        parts.push({ text: match[0], bold: true }); last = match.index! + match[0].length
      }
    }
    if (last < value.length) parts.push({ text: value.slice(last), bold: false })
    let runs: { text: string; bold: boolean; face: typeof font }[] = [], width = 0
    const flush = () => {
      if (!runs.length) return
      if (y < 83) addPage()
      let x = textX
      for (const run of runs) {
        // Keep emphasis in the same embedded font as body copy. Mixing the
        // embedded CJK-capable face with PDF standard Helvetica caused visible
        // tracking changes in bold phrases on some mobile PDF viewers.
        const runColor = run.bold ? rgb(.47, .30, .12) : color
        page.drawText(run.text, { x, y, size, font: run.face, color: runColor })
        const runWidth = run.face.widthOfTextAtSize(run.text, size)
        x += runWidth
      }
      y -= size * (compact ? 1.35 : 1.65); runs = []; width = 0
    }
    const append = (chunk: string, bold: boolean, face: typeof font) => {
      const previous = runs.at(-1)
      if (previous?.bold === bold && previous.face === face) previous.text += chunk
      else runs.push({text: chunk, bold, face})
      width += face.widthOfTextAtSize(chunk, size)
    }
    for (const part of parts) {
      for (const token of part.text.match(/\S+|\s+/g) ?? []) {
        if (!width && !token.trim()) continue
        const segments = shape(token, part.bold)
        const tokenWidth = segments.reduce((w, run) => w + run.face.widthOfTextAtSize(run.text, size), 0)
        if (width + tokenWidth > textWidth && width) {
          flush()
          if (!token.trim()) continue
        }
        for (const run of segments) {
          const span = run.face.widthOfTextAtSize(run.text, size)
          if (span <= textWidth) {
            if (width && width + span > textWidth) flush()
            append(run.text, part.bold, run.face)
          }
          else for (const character of run.text) {
            if (width + run.face.widthOfTextAtSize(character, size) > textWidth && width) flush()
            append(character, part.bold, run.face)
          }
        }
      }
    }
    flush(); y -= compact ? 3 : 9
  }
  // The supplied envelope artwork is the shared cover; text remains product-specific and selectable.
  frame(true)
  page.drawImage(envelopeCover, { x: 0, y: 0, width: W, height: H })
  const coverTitleLines: string[] = []
  let coverLine = ''
  for (const word of report.title.split(' ')) {
    const candidate = coverLine ? coverLine + ' ' + word : word
    if (font.widthOfTextAtSize(candidate, 24) > W - 130 && coverLine) { coverTitleLines.push(coverLine); coverLine = word }
    else coverLine = candidate
  }
  if (coverLine) coverTitleLines.push(coverLine)
  const titleGold = rgb(.98, .90, .72)
  let coverY = 566 + (coverTitleLines.length - 1) * 28
  for (const line of coverTitleLines) { centre(line, coverY, 24, titleGold, font); coverY -= 30 }
  centre('A PERSONAL SAJU READING', coverY - 6, 8.5, titleGold, font)
  centre(report.kind === 'bundle' ? '10 PERSONAL ANSWERS' : '7 PERSONAL ANSWERS', 92, 7.5, muted, font)
  centre(mode === 'test' ? 'SANDBOX TEST / No real payment charged' : 'YOUR PRIVATE READING', 81, 6.5, muted, font)
  // Show each reader their card before the letter or the reading.
  cardArtData ??= readFile(new URL('../../public/images/cards/destiny-background-v2.webp', import.meta.url))
    .then(bytes => sharp(bytes).png().toBuffer()).then(bytes => 'data:image/png;base64,' + bytes.toString('base64'))
  cardKeyData ??= readFile(new URL('../../public/images/cards/destiny-key-v2.png', import.meta.url))
    .then(bytes => 'data:image/png;base64,' + bytes.toString('base64'))
  for (const [index, card] of report.cards.entries()) {
    addPage()
    const labels = { personal: 'MY PERSONAL KEY', element: 'ELEMENT', zodiac: 'ZODIAC', numbers: 'MY NUMBERS', colour: 'MY COLOUR', watermark: mode === 'test' ? 'SANDBOX EDITION' : 'PERSONAL EDITION' }
    const svg = renderToStaticMarkup(createElement(DestinyCardArtwork, {
      card, id: `issued-card-${index}`, artworkHref: await cardArtData, keyHref: await cardKeyData, preview: false, showStem: false, labels,
    }))
    // Rasterize the illustration only. SVG font loading in librsvg depends on
    // host fonts. Draw all labels as selectable text with fonts in the PDF.
    const raster = await sharp(Buffer.from(svg.replace(/<text\b[^>]*>[\s\S]*?<\/text>/gu, ''))).resize(1080, 1350)
      .flatten({ background: { r: 250, g: 245, b: 232 } }).jpeg({ quality: 94, chromaSubsampling: '4:4:4' }).toBuffer()
    const cardImage = await pdf.embedJpg(raster)
    const scale = 450 / 1080, left = 72.64, base = 120
    page.drawImage(cardImage, { x: left, y: base, width: 450, height: 562.5 })
    const cream = rgb(.98, .93, .80), brass = rgb(.91, .75, .45)
    const cardText = (value: string, x: number, yy: number, size: number, max = 850, color = cream, bold = false) =>
      fittedText(value, left + x * scale, base + (1350 - yy) * scale, max * scale, size * scale, color, bold)
    cardText('THE FATE KEY', 540, 78, 28, 850, brass, true)
    cardText(labels.personal, 540, 129, 22)
    cardText(supportedName(card.displayName) ?? 'Your Personal Key', 540, 203, 61, 850, cream, true)
    cardText(card.title, 540, 252, 35, 850, brass)
    if (card.birthDate) cardText(card.birthDate, 540, 285, 21)
    cardText(`${card.stem} · ${card.daySymbol.toUpperCase()}`, 540, 862, 25, 850, brass)
    for (const [col, label] of [[210, labels.element], [430, labels.zodiac], [650, labels.numbers], [870, labels.colour]] as const)
      cardText(label, col, 947, 19, 185, brass, true)
    cardText(card.element.toUpperCase(), 210, 1007, 34, 185)
    cardText(`${card.zodiac.symbol} ${card.zodiac.name}`, 430, 1006, 34, 185)
    cardText(card.numbers.join(' · '), 650, 1011, 49, 185)
    cardText(card.colors[0].name, 870, 1051, 23, 185)
    for (const [lineIndex, line] of cardTextLines(card.sentence).entries()) cardText(line, 540, 1127 + lineIndex * 45, 37)
    cardText('thefatekey.com', 540, 1260, 26, 850, brass)
    cardText(labels.watermark, 540, 1300, 18, 850, brass)
    y = 91
    paragraph('A personal keepsake. Symbolic colours and numbers are cultural associations.', 9, muted)
  }
  addPage()
  const namedRecipient = supportedName(report.recipientName)
  if (namedRecipient) fittedText(`Dear ${namedRecipient},`, W / 2, 620, W - 108, 27, ink)
  y = namedRecipient ? 568 : 611
  const answerSummaries = pdfAnswerSummaries(report)
  const careerFocus = report.kind === 'career' && report.careerFocus ? CAREER_FOCUS[report.careerFocus] : undefined
  const focusedAnswer = careerFocus ? answerSummaries.find(answer => answer.id === careerFocus.questionId) : undefined
  if (focusedAnswer && careerFocus) {
    paragraph(`Your focus · ${careerFocus.en}`, 13, gold, false, true)
    paragraph(focusedAnswer.title, 12, ink, true, true)
    paragraph(focusedAnswer.answer, 12, ink, true)
    if (focusedAnswer.practicalCheck) paragraph(focusedAnswer.practicalCheck, 11, ink)
  } else {
    paragraph('Some parts of your story may feel familiar. Others may give you a new way to look at a choice, a relationship or the work you do every day.', 12)
    paragraph('This letter follows the patterns in your Saju chart. Read slowly, notice what feels relevant, and leave room for the life you know better than any report can.', 12)
    paragraph('The chart notes explain where each interpretation begins. You can return to them whenever you want to look more closely.', 12)
  }
  y -= 25; paragraph('With care,', 13); paragraph('THE FATE KEY', 16, gold)
  y -= 25; paragraph('Your reading follows on the next page.', 10, muted)
  addPage()
  centre('Your Questions', 610, 23, gold, display)
  centre('Tap a question to go straight to its answer.', 584, 10, muted, font)
  y = 548
  for (const question of questionDefinitions) {
    const rowPage = page
    const top = y + 10
    paragraph(`${String(question.order).padStart(2, '0')}  ${question.title}`, 11.5, ink)
    questionTocRows.push({ id: question.id, page: rowPage, bottom: y + 24, top })
  }
  addPage()
  let inAppendix = false
  const shortPdfAppendix = (text: string) => {
    const start = text.indexOf('Calculation notes')
    const end = text.indexOf('How this reading is prepared', start < 0 ? 0 : start)
    if (start < 0 || end < 0) return text
    const unknownBirthTime = /birth time (?:was )?not (?:provided|known)|unknown birth time|birth time is unknown/i.test(text)
    const summary = [
      'Calculation notes',
      'This reading uses your calculated birth-year, birth-month and birth-day signs. Technical chart terms and repeated calculation details are omitted here; your answers above explain the personal meaning.',
    ].join('\n\n')
    const prepared = text.slice(0, start) + summary + '\n\n' + text.slice(end)
    const methodStart = prepared.indexOf('How this reading is prepared', start)
    if (methodStart < 0) return prepared
    // The source method notes are detailed for auditability. Buyers need only
    // the input/timezone policy and the limits that change how their reading is read.
    const limit = prepared.indexOf('\n\nTHE FATE KEY |', methodStart)
    const methodEnd = limit < 0 ? prepared.length : limit
    const method = [
      'How this reading is prepared',
      'Birthplace local time, including historical daylight saving, is used for the chart. Longitude adjustment is approximate.',
      ...(unknownBirthTime ? ['Your birth time is unknown, so no hour sign is included or estimated. Ten-year cycle start dates are approximate.'] : ['Your recorded birth time is used; timing descriptions are comparisons, not guaranteed events.']),
      'This is a traditional Saju interpretation, not a diagnosis or a validated prediction. Annual comparisons use a shared reference time and do not change your birthplace chart.',
    ].join('\n\n')
    return prepared.slice(0, methodStart) + method + prepared.slice(methodEnd)
  }
  const pdfText = shortPdfAppendix(report.text)
  const blocks = pdfText.split(/\n+/).map(block => block.trim()).filter(Boolean)
  const isMonthHeading = (value: string) => /^(?:January|February|March|April|May|June|July|August|September|October|November|December) (?:19|20|21)\d{2}$/u.test(value)
  for (let i = blocks.length - 1; i > 0; i--) {
    if (!isMonthHeading(blocks[i])) continue
    const [theme, money, home, action, caution] = blocks.slice(i + 1, i + 6)
    if (theme && money?.startsWith('Money: ') && home?.startsWith('At home: ')
      && action?.startsWith('Practical point: ') && caution?.startsWith('Main caution: ')) {
      blocks.splice(i + 1, 5, theme, action, caution, money, home)
    }
  }
  let answerTextNext = false
  for (const [blockIndex, block] of blocks.entries()) {
    const value = block.trim()
    if (!value) continue
    if (value.startsWith('Question: ')) {
      // Keep the question with the opening of its answer. Resolve the link
      // after a page break so a tap always lands on the visible question.
      if (y < 250) addPage()
      const definition = questionDefinitions.find(question => question.title === value.slice('Question: '.length).trim())
      if (definition && !questionDestinations.has(definition.id)) questionDestinations.set(definition.id, { page, y: y - 2 })
    }
    const sourceUrl = value.match(/(?:^|: )(https:\/\/\S+)$/u)
    if (sourceUrl) {
      const url = new URL(sourceUrl[1])
      if (url.protocol !== 'https:') continue
      if (y < 103) addPage()
      const prefix = value.slice(0, sourceUrl.index).trim()
      const label = prefix || (url.hostname === 'www.korea.net' ? 'Read the source on Korea.net'
        : url.hostname.endsWith('.wikisource.org') ? 'Read the source on Wikisource' : `Read the source on ${url.hostname}`)
      const rowY = y, linkPage = page
      paragraph(label, 11.2, rgb(.22, .32, .48), false, true)
      const link = pdf.context.obj({
        Type: PDFName.of('Annot'), Subtype: PDFName.of('Link'),
        Rect: [textX, rowY - 3, Math.min(W - textX, textX + englishRegular.widthOfTextAtSize(label, 11.2)), rowY + 11],
        Border: [0, 0, 0], A: { S: PDFName.of('URI'), URI: PDFString.of(url.href) },
      })
      linkPage.node.addAnnot(pdf.context.register(link))
      continue
    }
    if (/^THE FATE KEY · /.test(value)) inAppendix = false
    if (value === 'Your Twelve Months') {
      addPage()
      paragraph('Your 12-Month Planner', 24, headingInk, false, true)
      paragraph('Clearer support means a stronger match for a specific activity. A small test is a weaker signal; extra care means checking the terms before committing.', 12.5, muted)
      const rows = blocks.slice(blockIndex + 1).flatMap((month, i, rest) => {
        const tag = rest[i + 1]?.match(/^(?:[A-Za-z]+ \d{4}: )?(Clearer support|Worth a small test|Extra care|Main focus):/u)?.[1]
        return isMonthHeading(month) && tag ? [{month, tag}] : []
      })
      if (rows.length !== 12) throw new Error('Forecast planner requires twelve classified months')
      for (const row of rows) paragraph(`${row.month}  ·  ${row.tag}`, 13.1, row.tag === 'Extra care' ? headingInk : ink, false, true, true)
      addPage()
      paragraph('Your Twelve Months', 22, headingInk, false, true)
      continue
    }
    if (isMonthHeading(value)) {
      if (y < 330) addPage()
      y -= 8
      paragraph(value, 18, ink, false, true, true)
      continue
    }
    if (value === 'Calculation notes') { inAppendix = true; if (y < 650) addPage() }
    // A two-person header must not consume the space reserved for five key answers.
    if (value === 'Your reading at a glance') {
      tocRowsRemaining = 5
      const answerHeight = blocks.slice(blockIndex + 1, blockIndex + 6).reduce((height, answer) => {
        let lines = 1, width = 0
        for (const word of clean(answer).split(/\s+/)) {
          const next = font.widthOfTextAtSize(word + ' ', 11.4)
          if (width + next > textWidth && width) { lines++; width = 0 }
          width += next
        }
        return height + lines * 11.4 * 1.72 + 9
      }, 70)
      if (y - answerHeight < 83) addPage()
    }
    const heading = /^(\d{2} [·-]|THE FATE KEY|Your Ten-Year|Your reading at a glance|Your Everyday Compass|Calculation notes|Symbolic colours & numbers|Chart terms in plain English|How this reading is prepared)/.test(value)
    const note = inAppendix || /^(From (your|the) chart:|Why this focus:|Report edition|Sources|Method|Calculated start:)/.test(value)
    const questionPrompt = value.startsWith('Question: ')
    if (questionPrompt || (/^\d{2} [·-]/.test(value) && !inAppendix)) answerTextNext = true
    if (heading && !inAppendix && value !== 'Your reading at a glance' && y < 350) addPage()
    if (heading) {
      if (/^\d{2} [·-]/.test(value)) {
        const destinationTitle = value.replace(/^\d{2} [·-]\s*/, '').trim()
        // Some detailed/source sections repeat the buyer-facing headings.
        // Preserve the first occurrence so overview links land on the actual
        // customer answer, not a later appendix copy.
        if (!tocDestinations.has(destinationTitle)) tocDestinations.set(destinationTitle, { page, y: y - 10 })
      }
      y -= 10; paragraph(value, 16, headingInk); y -= 5
    } else {
      const toc = tocRowsRemaining > 0 && value.includes(' — ')
      const rowBaseline = y
      const top = rowBaseline + 11
      const tocLabel = toc ? value.split(' — ', 1)[0].trim() : ''
      const tocPage = page
      const highlightAnswer = !note && !questionPrompt && answerTextNext
      if (questionPrompt) {
        paragraph(value, 15.2, headingInk, false, false, true)
      } else if (highlightAnswer && /^(?:Your Answer|Answer):/.test(value)) {
        // Only the direct conclusion is in display type. The rest stays in
        // readable body type, with the original words and order intact.
        const lead = firstSentence(value)
        paragraph(lead, 17, ink, false, false, true)
        if (lead.length < value.length) paragraph(value.slice(lead.length).trim(), 15.2, ink, true)
      } else if (!note && /^Answer detail: /i.test(value)) {
        for (const line of value.split('\n')) {
          if (y < 146) addPage()
          paragraph(line, 15.2, ink, true)
        }
      } else paragraph(value, note ? 10.2 : highlightAnswer ? 17 : 15.2, note ? muted : ink, highlightAnswer || !note, false, highlightAnswer)
      if (highlightAnswer && report.featuredBasis && /^\s*(?:Your Answer|Answer):/i.test(value)) {
        const previous = blocks[blockIndex - 1]
        const target = questionDefinitions.find(question => question.id === report.featuredBasis?.questionId)
        if (target && previous === `Question: ${target.title}`) {
          paragraph('Why this answer?', 11, gold, false, true)
          paragraph(report.featuredBasis.text, 11, ink, false, true)
        }
      }
      if (answerTextNext && !questionPrompt && !heading && !note) answerTextNext = false
      if (toc) { tocRows.push({ label: tocLabel, page: tocPage, bottom: rowBaseline - 4, top }); tocRowsRemaining-- }
    }
  }
  if (report.kind === 'career' && report.careerCharts) {
    const charts = report.careerCharts
    const section = (title: string, subtitle: string) => {
      addPage(); paragraph(title, 16, gold); paragraph(subtitle, 10.2, muted)
    }
    section('Four Pillars & Five Elements', 'Calculated birth-chart symbols. The bars count visible markers only; they do not measure strength or fortune.')
    for (const pillar of charts.pillars) paragraph(`${pillar.position}: ${pillar.ganzi} | stem ${pillar.stemGod} | branch ${pillar.branchGod} | hidden ${pillar.hidden.map(item => item.god).join(', ') || 'none listed'}`, 10.2, ink)
    paragraph(`Day Master: ${charts.dayMaster} | strength: ${charts.strength}`, 10.5)
    paragraph(`Strength basis: ${charts.strengthEvidence.join(' ')}`, 9.8, muted)
    paragraph('Visible Five Elements · exposed stems and branches', 12, gold)
    paragraph(charts.elements.map(item => `${item.element} ${item.count}`).join('  ·  ') + `  |  ${charts.elementTotal} counted markers`, 10.5)
    y -= 8
    const elementPalette: Record<string, ReturnType<typeof rgb>> = { Wood: rgb(.25,.43,.34), Fire: rgb(.65,.32,.28), Earth: rgb(.65,.51,.28), Metal: rgb(.39,.46,.51), Water: rgb(.20,.32,.49) }
    const maxElement = Math.max(1, ...charts.elements.map(item => item.count))
    for (const [index, item] of charts.elements.entries()) {
      const yy = y - index * 25
      page.drawText(item.element, { x: textX, y: yy, size: 10, font, color: ink })
      page.drawRectangle({ x: textX + 70, y: yy - 1, width: 290, height: 10, color: rgb(.91,.89,.83) })
      if (item.count) page.drawRectangle({ x: textX + 70, y: yy - 1, width: 290 * item.count / maxElement, height: 10, color: elementPalette[item.element] ?? gold })
      page.drawText(String(item.count), { x: textX + 372, y: yy, size: 10, font, color: ink })
    }
    y -= charts.elements.length * 25 + 10
    const visibleGods = charts.visibleCounts.filter(row => row.count).map(row => `${row.label} ${row.count}`).join(' · ')
    const hiddenGods = charts.hiddenCounts.filter(row => row.count).map(row => `${row.label} ${row.count}`).join(' · ')
    paragraph(`Ten Gods · visible: ${visibleGods || 'none counted'}; hidden: ${hiddenGods || 'none counted'}. These are placement counts, not weights.`, 9.6, muted)
    section('Career & Money Structure', 'The indicators below name chart features; the reading above explains what they mean for you.')
    paragraph(`Visible money markers: ${charts.moneyEvidence.map(item => `${item.label} · ${item.source}`).join('; ') || 'none'}. Hidden money markers: ${charts.hiddenMoneyEvidence.map(item => `${item.label} · ${item.source}`).join('; ') || 'none'}.`, 10.2)
    paragraph('Income routes', 12, gold)
    for (const route of charts.incomeRoutes) paragraph(`${route.from} → ${route.to}: ${route.present ? `present (${[...new Set(route.gods)].join(', ') || 'calculated route'})` : 'not found in checked positions'}.`, 10.2)
    paragraph(charts.structureStatus.startsWith('Conditional route:') ? 'A conditional balancing preference is assigned under the stated rule. It is a reading aid, not a universally lucky element.' : 'No single balancing preference is assigned because the checked signals do not point to one route.', 9.8, muted)
    paragraph('Employment vs independent work', 12, gold)
    for (const signal of [...charts.employmentSignals, ...charts.independentSignals]) paragraph(`${signal.label}: ${signal.present ? 'present' : 'not prominent'} — ${signal.note}`, 9.8)
    const relevantCycles = charts.cycles.filter(cycle => Number(cycle.span.slice(0, 4)) <= charts.years.at(-1)!.year && Number(cycle.span.slice(5, 9)) >= charts.years[0].year)
    paragraph('Ten-year cycle timeline', 12, gold)
    paragraph(charts.caveat, 9.5, muted)
    for (const cycle of relevantCycles) paragraph(`${cycle.start} to ${cycle.end ?? 'next calculated boundary'} · ${cycle.ganzi} · ${cycle.stemGod} / ${cycle.branchGod} · work: ${cycle.workTheme.split(/[.!?]/)[0]} · money: ${cycle.moneyTheme.split(/[.!?]/)[0]}`, 9.8)
    section('Year-by-Year Outlook', 'Annual comparison points show the calculated pillar, active cycle and whether a checked relationship needs review. No luck score is assigned.')
    for (const year of charts.years) paragraph(`${year.year} · ${year.pillar} · ${year.stemGod} / ${year.branchGod} · cycle ${year.cycle.split(' (')[0]} · ${year.tension ? 'a checked pair relationship is present' : 'no checked friction pattern at this reference'}.`, 10.1)
    paragraph('Use the chapter text for the personal meaning of these markers. A recorded relationship signals a question to examine; it does not predict a specific event.', 9.6, muted)
  }
  addPage()
  if (answerSummaries.length !== questionDefinitions.length) {
    throw new Error(`PDF summary needs an answer for every official question: ${report.kind} ${answerSummaries.length}/${questionDefinitions.length}`)
  }
  const answerById = new Map(answerSummaries.map(answer => [answer.id, answer]))
  const summaryRoles = SUMMARY_ROLES[report.kind]
  const glanceIds = focusedAnswer ? [focusedAnswer.id, ...summaryRoles.glance.filter(id => id !== focusedAnswer.id)] : summaryRoles.glance
  const glanceAnswers = glanceIds.flatMap(id => answerById.has(id) ? [answerById.get(id)!] : []).slice(0, 3)
  if (glanceAnswers.length < 3) throw new Error(`PDF summary needs at least three distinct answers: ${report.kind}`)
  centre(report.kind === 'bundle' ? 'Your Life in One View' : 'Your Personal Summary', 615, 23, ink, display)
  y = 578
  paragraph('Your Next Steps', 14, headingInk, false, true)
  const priorityActions = report.nextSteps?.length ? report.nextSteps : glanceAnswers.map(answer => ({label: answer.title, text: answer.practicalCheck ?? firstSentence(answer.answer)}))
  for (const [index, action] of priorityActions.entries()) {
    paragraph(`${index + 1}. ${action.label}`, 12, ink, false, true, true)
    paragraph(action.text, 11.7, ink, false, true)
    y -= 9
  }
  paragraph('How Your Destiny Card Connects', 13, headingInk, false, true)
  paragraph(`The card's ${report.cards[0].title.replace(/^The\s+/i, '')} theme uses ${report.cards[0].element}. Its line, “${report.cards[0].sentence},” echoes a personal theme explored in the answers above; it adds no separate prediction.`, 10.2, ink, false, true)
  // The closing seal rests on an antique stationery ribbon.
  const sealY = 112
  const wax = rgb(.35, .12, .16), lightGold = rgb(.88, .72, .43)
  // Scalloped wax edge, engraved rays and a beaded double rim.
  page.drawCircle({ x: W / 2 + 1, y: sealY - 1.5, size: 42, color: rgb(.20, .10, .12), opacity: .12 })
  for (let i = 0; i < 32; i++) {
    const angle = i * Math.PI / 16
    page.drawCircle({ x: W / 2 + Math.cos(angle) * 38, y: sealY + Math.sin(angle) * 38, size: 3.5, color: wax, borderColor: gold, borderWidth: .4 })
  }
  page.drawCircle({ x: W / 2, y: sealY, size: 38, color: wax, borderColor: lightGold, borderWidth: .8 })
  for (let i = 0; i < 64; i++) {
    const angle = i * Math.PI / 32
    page.drawCircle({ x: W / 2 + Math.cos(angle) * 35, y: sealY + Math.sin(angle) * 35, size: .45, color: lightGold })
  }
  page.drawCircle({ x: W / 2, y: sealY, size: 32.5, borderColor: gold, borderWidth: .45 })
  page.drawCircle({ x: W / 2, y: sealY, size: 30, borderColor: gold, borderWidth: .25 })
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const angle = side === 1 ? -.5 + i / 6 : Math.PI + .5 - i / 6
      const x = W / 2 + Math.cos(angle) * 24.5, yy = sealY + Math.sin(angle) * 24.5
      page.drawEllipse({ x, y: yy, xScale: 1.1, yScale: 2.0, color: gold, opacity: .8 })
    }
  }
  for (const dx of [-13.5, 13.5]) {
    page.drawLine({ start: { x: W / 2 + dx - 1.5, y: sealY + 2 }, end: { x: W / 2 + dx + 1.5, y: sealY + 2 }, color: lightGold, thickness: .5 })
    page.drawLine({ start: { x: W / 2 + dx, y: sealY + .5 }, end: { x: W / 2 + dx, y: sealY + 3.5 }, color: lightGold, thickness: .5 })
  }
  centre('THE FATE KEY', sealY + 23.5, 5.5, paper)
  const markSize = 33, markScale = markSize / 105
  const markX = W / 2 - markSize / 2, markY = sealY - 30
  page.pushOperators(pushGraphicsState(), rectangle(markX, markY, markSize, 108 * markScale), clip(), endPath())
  page.drawImage(artwork, { x: markX - 62 * markScale, y: markY - (979 - 6 - 108) * markScale, width: 1606 * markScale, height: 979 * markScale })
  page.pushOperators(popGraphicsState())
  centre('PRIVATE EDITION', sealY - 22, 4.5, paper)
  const pages = pdf.getPages()
  pages.forEach((p, i) => {
    if (i === 0) return
    p.drawLine({ start: { x: 54, y: 63 }, end: { x: W - 54, y: 63 }, color: gold, thickness: .4 })
    if (report.reference) p.drawText(report.reference, { x: 54, y: 62, size: 7, font, color: muted })
    p.drawText(`THE FATE KEY | PRIVATE LETTER | ${i + 1} / ${pages.length}`, { x: 54, y: 47, size: 8, font, color: muted })
  })
  // Make the five opening overview entries real internal PDF links. Each
  // destination is captured from the rendered section heading, so page breaks
  // do not invalidate the target.
  for (const row of tocRows) {
    const destination = [...tocDestinations.entries()].find(([title]) => title === row.label || title.startsWith(row.label) || row.label.startsWith(title))?.[1]
    if (!destination) continue
    const annotation = pdf.context.obj({
      Type: PDFName.of('Annot'), Subtype: PDFName.of('Link'),
      Rect: pdf.context.obj([PDFNumber.of(textX), PDFNumber.of(row.bottom), PDFNumber.of(W - 54), PDFNumber.of(row.top)]),
      Border: pdf.context.obj([PDFNumber.of(0), PDFNumber.of(0), PDFNumber.of(0)]),
      Dest: pdf.context.obj([destination.page.ref, PDFName.of('XYZ'), PDFNull, PDFNumber.of(destination.y), PDFNull]),
    })
    row.page.node.addAnnot(pdf.context.register(annotation))
  }
  for (const row of questionTocRows) {
    const destination = questionDestinations.get(row.id)
    if (!destination) throw new Error(`PDF question contents has no answer destination: ${report.kind}/${row.id}`)
    const annotation = pdf.context.obj({
      Type: PDFName.of('Annot'), Subtype: PDFName.of('Link'),
      Rect: pdf.context.obj([PDFNumber.of(textX), PDFNumber.of(row.bottom), PDFNumber.of(W - 54), PDFNumber.of(row.top)]),
      Border: pdf.context.obj([PDFNumber.of(0), PDFNumber.of(0), PDFNumber.of(0)]),
      Dest: pdf.context.obj([destination.page.ref, PDFName.of('XYZ'), PDFNull, PDFNumber.of(destination.y), PDFNull]),
    })
    row.page.node.addAnnot(pdf.context.register(annotation))
  }
  return pdf.save()
}
