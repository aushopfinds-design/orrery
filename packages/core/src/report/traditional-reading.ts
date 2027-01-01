import { reportOverviewText, reportOverview } from './report-overview.ts'
import { humanMonth } from './period-voice.ts'
import { parseCalendarMonth } from './calendar-window.ts'
import { deliveredChapter, calculationAppendix } from './report-delivery.ts'
import { customerNarrative, customerPeriod } from './purchase-narrative.ts'
import { purchaseTimingSections } from './purchase-timing-sections.ts'
import { customerEnglish } from './customer-language.ts'
import { resolutionEnglish } from './resolution-language.ts'
import { buildInterpretationPlan } from './interpretation-plan.ts'
import type { InterpretationPlan } from './interpretation-plan.ts'
import { questionGuides } from './personal-answer-guides.ts'
import { BUYER_QUESTIONS, buyerOutline, type BuyerOutlineKind } from './buyer-outline.ts'
import { structuralAssessment, structuralFacts, englishStructuralAssessment, periodAssessment, STRUCTURE_POLICY } from './structural-assessment.ts'
import type { SajuResult } from '../types.ts'
import type { ReportChapter, CompleteReading } from './complete-reading.ts'
import { buildFreeReading, REPORT_EDITION } from './complete-reading.ts'
import { finishReading, subject, pillarFact, selectedCycles, cycleFacts, validateYear } from './category-shared.ts'
import type { CategoryReading, ReportMonth } from './category-shared.ts'
import type { FocusCategory } from './category-catalog.ts'
import { buildReportExtras, reportExtrasText } from './report-extras.ts'
import { explainCalculation, PAIR_METHOD_NOTE, REFERENCE_CLOCK_NOTE, chartGlossaryFor } from './calculation-notes.ts'
import { plainReadingText } from './reading-text.ts'
import { STEMS } from './reading.ts'
import { PERSONAL_PROFILES, RELATIONSHIP_PROFILES } from './reading-profiles.ts'
import { availablePillars, godText, natalAnalysis, natalPatterns, pairObservation, relationGod, fiveYearPoints, monthlyPoint, timingPoint, POSITION } from './traditional-analysis.ts'
import { zodiacContext } from './zodiac-context.ts'

const METHOD = [
  'This report contains no diagnosis, treatment or health-event prediction.',
  'This is a traditional Saju interpretation of calculated symbols, not a factual assessment of your personality or a validated prediction. The situations describe possible expressions, not events known to have happened.',
  'Emphasis means repetition in named positions. Visible relationships, principal branch stems and all hidden stems are listed separately; they are not added into a fortune score. A hidden principal stem also appears in the principal-branch comparison and is not an extra independent vote.',
  'Visible counts are not a full assessment of day-master strength. This report does not claim to diagnose that from counts. The separate FATE-qualitative-r1 rule requires agreement between the month, roots and exposed relationships. Mixed, unknown-hour and exceptional cases are deferred. It is a provisional interpretation policy, not a universal school or a validated outcome model.',
  'The separate FATE-ordinary-structure-r1 policy checks the month anchor, observed production chains and competing exposed relationships. It can return a conditional single balancing preference only for its bounded ordinary cases. A withheld result is explicit; no element transformation, universal structure success or climate prescription is certified.',
  'A money relationship is a traditional topic, not a forecast of income or return. A clash is not a forecast of loss, illness or separation; a combination does not guarantee cooperation or marriage.',
  PAIR_METHOD_NOTE,
  REFERENCE_CLOCK_NOTE,
]
function methods(result: SajuResult, second?: SajuResult, kind: BuyerOutlineKind = 'complete') {
  const timingNote = kind === 'wellbeing' ? [] : kind === 'year'
    ? ['Annual references use 15 July and monthly references use the 15th, each at 12:00 Asia/Seoul. They are comparison points, not the start or the full span of a Gregorian year or month. Solar-term boundaries can change the pillar within a calendar month.']
    : ['Annual references use 15 July at 12:00 Asia/Seoul. They are comparison points, not the start or the full span of a Gregorian year.']
  return [`Structural interpretation policy: ${STRUCTURE_POLICY}. Provisional evidence-led review edition; not a certified expert reading.`, ...explainCalculation(result.input).notes, ...(second ? explainCalculation(second.input).notes.map(note => `Your partner: ${note}`) : []), ...METHOD, ...timingNote,
    ...(result.input.unknownTime || second?.input.unknownTime ? ['An unknown birth time uses three pillars and excludes every hour fact, hidden stem and pair comparison. Ten-year starting dates remain approximate; no hour is inferred.'] : [])]
}
export function shortParagraphs(text: string): string[] {
  const sentences = customerEnglish(text).match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) ?? [text]
  const out: string[] = []; let current = ''
  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/)
    if (words.length > 80) {
      if (current) { out.push(current); current = '' }
      for (let index = 0; index < words.length; index += 75) out.push(words.slice(index, index + 75).join(' '))
      continue
    }
    const next = (current + ' ' + sentence.trim()).trim()
    if (next.split(/\s+/).length > 80 && current) { out.push(current); current = sentence.trim() } else current = next
  }
  if (current) out.push(current)
  return out
}
function labelledParagraph(label: string, text: string) { return shortParagraphs(`${label}: ${text}`) }
function section(id: string, title: string, paragraphs: string[], evidence: string[], caution: string, action: string, icon = 'personality'): ReportChapter {
  const detailed = paragraphs.filter(text => /^(The checked positions are |No complete three-branch |A complete branch group |Only within the hidden stems|Every relationship found in the hidden stems|No same-element hidden stem)/.test(text) || /day stem has same-element roots/.test(text) || text.startsWith('The evidence lists every cross-chart pair.'))
  const readable = paragraphs.filter(text => !detailed.includes(text)).flatMap(shortParagraphs)
  return { id, title, lead: readable[0], paragraphs: readable.slice(1), evidence: [...new Set([...evidence, ...detailed])], tryThis: action, guidance: { keepClose: [action], watchFor: [caution] }, icon }
}
function chartFacts(result: SajuResult, indices = [1, 2]) { return indices.filter(i => !(i === 0 && result.input.unknownTime)).map(i => pillarFact(result, i)) }
function style(result: SajuResult) {
  const a = natalAnalysis(result), p = PERSONAL_PROFILES[a.day.pillar.stem]
  return [
    `Your birth-day sign is ${STEMS[a.day.pillar.stem].name}, traditionally pictured as ${p.image}. In everyday life, this points to ${p.focus}. You tend to need ${p.need}.`,
    p.strength,
    a.rootText,
    `Your birth month adds a ${a.season} theme to this picture. It is part of the traditional reading, but counting signs alone cannot tell us how easily you will handle extra demands.`,
  ]
}
function emphasis(result: SajuResult) {
  const a = natalAnalysis(result)
  return [a.emphasis,
    `Your birth-month stem describes ${godText(a.month.stemSipsin).meaning}. ${godText(a.month.stemSipsin).work}`,
    a.month.stemSipsin === a.month.branchSipsin ? `The principal stem within the birth month repeats ${godText(a.month.stemSipsin).name}. The public role and the routine underneath it therefore emphasise the same traditional relationship.` : `The principal stem within the birth month adds ${godText(a.month.branchSipsin).name}. ${godText(a.month.branchSipsin).work} That is a different layer from the visible month stem; neither cancels the other.`,
    a.hiddenOnly.length ? `Only within the hidden stems, the chart also contains ${a.hiddenOnly.map(god => godText(god).name).join(', ')}. These are less visible in this comparison and may be expressed through the responsibilities or setting rather than the first impression.` : 'Every relationship found in the hidden stems also appears in a checked visible or principal position. No extra hidden-only theme is added.',
  ]
}
function wealth(result: SajuResult) {
  const a = natalAnalysis(result), visible = a.visible.filter(item => item.god === '正財' || item.god === '偏財'), hidden = a.hidden.filter(item => item.god === '正財' || item.god === '偏財')
  const regular = visible.some(item => item.god === '正財'), opportunity = visible.some(item => item.god === '偏財')
  const conclusion = regular && opportunity ? 'Your chart shows two money themes: steady income from ongoing work, and new opportunities through customers or deals. These can work alongside each other; neither guarantees a higher income.' : regular ? 'Steady pay, repeat customers and manageable bills are the main money themes in this part of your chart.' : opportunity ? 'New customers, deals and work with changing fees are the main money themes in this part of your chart. A promising offer still needs to turn into paid work.' : hidden.length ? 'The signs linked with money appear in the less obvious parts of your chart. Earning may be tied to the skills, duties or contacts behind your main role, rather than being your most obvious theme.' : 'This part of your chart does not give a clear money pattern. That does not mean you cannot earn well. Your work, skills and real opportunities still matter.'
  const output = a.visible.some(item => item.god === '食神' || item.god === '傷官'), peers = a.visible.some(item => item.god === '比肩' || item.god === '劫財')
  const capacity = structuralAssessment(result)
  const capacityText = capacity.tendency === 'support-needed' ? 'Your chart suggests that extra demands may need more support. A new source of income could also mean more work, costs or duties to manage.' : capacity.tendency === 'supported' ? 'Your chart shows support for taking on useful work and managing resources. This gives you something to build on, but it cannot tell us whether a particular offer will make a profit.' : 'Your chart gives a mixed picture of how much extra work or responsibility may suit you. More money-related activity is not automatically an easier time financially.'
  return [conclusion, capacityText,
    `The checked positions are ${visible.length ? visible.map(item => `${item.source} (${godText(item.god).name})`).join('; ') : 'without a direct visible money relationship'}. ${hidden.length ? `The hidden check finds ${hidden.map(item => `${item.stem} in the ${item.source}`).join('; ')}. Hidden entries are supporting evidence, not additional strength points.` : 'No hidden money stem was found either.'}`,
    output ? 'Your chart also links money with skills and expression. This may show up as making a product, explaining an idea or providing a useful service. Having the skill and finding someone willing to pay for it are separate steps.' : 'This part of your chart does not show a clear link from producing something to earning from it. Income could still come through your qualifications, a job or a business agreement.',
    peers ? 'A peer relationship is visible too. In a money context, shared fees, family obligations or a collaboration can put independence and shared resources in the same decision. The caution is unclear division of money, not an assumed financial loss.' : 'No peer relationship appears in these checked positions. That removes this particular sharing-and-competition theme; it does not remove ordinary contractual or financial risks.',
  ]
}
function yearFlow(result: SajuResult, year: number, topic: 'work' | 'money' | 'business' | 'love' | 'balance', count = 5) {
  return fiveYearPoints(result, year, count).map((point, i) => {
    const g = godText(point.god), inner = godText(point.innerGod)
    return `${year + i} — ${g.name}${point.god !== point.innerGod ? `, with ${inner.name} underneath` : ' repeated in both checked layers'}. ${g[topic]} ${periodAssessment(result, point.pillar, point.date).text} ${point.clash.length ? `A clash touches the birth ${point.clash.map(item => POSITION[item.index]).join(' and ')} pillar${point.clash.length > 1 ? 's' : ''}; changing responsibilities or conflicting schedules are the caution to examine.` : point.active.length ? `A recorded pair pattern touches the birth ${point.active.map(item => POSITION[item.index]).join(' and ')} pillar${point.active.length > 1 ? 's' : ''}; the detailed evidence records which pattern.` : 'No pair pattern is recorded against the available birth pillars at this reference.'}`
  })
}
function timelineFacts(result: SajuResult, year: number, count = 5) { return fiveYearPoints(result, year, count).flatMap(point => { const assessment = periodAssessment(result, point.pillar, point.date); return [...point.facts, ...assessment.evidence, customerEnglish(assessment.text)] }) }
function cycles(result: SajuResult, year: number, topic: 'work' | 'business' | 'love' = 'work') {
  const found = selectedCycles(result, year)
  return found.length ? found.map(cycle => {
    const index = result.daewoon.indexOf(cycle), next = result.daewoon[index + 1]
    return `From the calculated start ${cycle.startDate.toISOString().slice(0, 10)}${next ? ` until the next start ${next.startDate.toISOString().slice(0, 10)}` : ' for the calculated ten-year cycle'}: ${godText(cycle.stemSipsin).name}, with ${godText(cycle.branchSipsin).name} as an underlying theme. ${godText(cycle.stemSipsin)[topic]} ${cycle.stemSipsin === result.pillars[2].stemSipsin ? 'The cycle repeats your birth-month stem relationship, bringing the same topic into the longer timing layer.' : `This differs from the birth-month stem’s ${godText(result.pillars[2].stemSipsin).name}, so the longer period adds a different demand to the natal work pattern.`}`
  }) : [`No current or upcoming ten-year cycle is available for ${year} in the calculated range. No later cycle or timing conclusion has been invented to fill that gap.`]
}
function structural(result: SajuResult) {
  const pattern = natalPatterns(result), active = pattern.pairs.filter(item => item.found.length)
  return [active.length ? `The available birth pillars contain ${active.length} pair comparison${active.length > 1 ? 's' : ''} with a recorded relationship. These are separate checks, not a total measure of conflict or luck.` : 'The available birth pillars contain no pair relationship in the checked tables. This reading does not invent a clash or a combination to make the chart sound more dramatic.',
    ...active.map(item => item.text),
    pattern.groups.length ? `A complete branch group is present: ${pattern.groups.map(item => `${item.type}${item.detail ? ` (${item.detail})` : ''}`).join('; ')}. All required branches are present; the report does not assume that the group transforms the chart’s elements.` : 'No complete three-branch or directional combination was found in the available natal branches. A two-branch partial pattern is not promoted into a complete group.',
    'The practical distinction is between attraction or attachment and friction or movement. A chart can contain both. These describe traditional tensions within the chart, not a record of family events or a prediction that a relationship will end.',
  ]
}
function elementPicture(result: SajuResult) {
  const snap = buildFreeReading(result), a = natalAnalysis(result), max = Math.max(...snap.elements.map(item => item.count)), top = snap.elements.filter(item => item.count === max), absent = snap.elements.filter(item => item.count === 0)
  return [
    `The visible element picture is ${snap.elements.map(item => `${item.element} ${item.count}`).join(', ')} across ${snap.visibleMarkers} symbols. ${top.map(item => item.element).join(' and ')} ${top.length > 1 ? 'are' : 'is'} most frequent in this unweighted count.`,
    a.rootText,
    'These counts help describe the chart. They are not scores for your personality, health or future.',
    absent.length ? `${absent.map(item => item.element).join(' and ')} ${absent.length > 1 ? 'do' : 'does'} not appear among the main signs. This does not mean you lack an ability or need to buy or consume something to change your chart.` : 'All five elements appear visibly. This is variety in the symbol picture, not proof of emotional balance, good health or equal strength between elements.',
  ]
}
function extras(kind: 'complete' | FocusCategory, result: SajuResult, chapters: ReportChapter[], year: number, second?: SajuResult) {
  const annual = kind === 'year' ? timingPoint(result, year) : undefined
  const original = buildReportExtras(kind, result, { year, second, ...(annual ? { annual: { god: annual.god, pillar: annual.pillar, theme: godText(annual.god).name } } : {}) })
  const chosen = chapters.slice(0, 3)
  return { ...original, compact: true,
    questions: chosen.map(item => ({ question: item.title.replace(/^\d+ · /, ''), answer: item.lead, basis: item.evidence[0] ?? '' })),
    keepClose: kind === 'complete' ? original.keepClose : chosen.map(item => ({ title: item.title, text: item.guidance.keepClose[0] })),
    stepBack: kind === 'complete' ? original.stepBack : [...chosen.filter(item => item.guidance.watchFor.length).map(item => ({ title: item.title, text: item.guidance.watchFor[0] })), ...original.stepBack].slice(0, 3),
    reminder: 'Use the reading to name a traditional pattern. Actual choices, consent and circumstances determine what happens.',
    experiment: { title: 'Before a consequential decision', steps: chosen.map(item => item.tryThis) },
    evidence: [...new Set(chosen.flatMap(item => item.evidence).slice(0, 5))],
  }
}
function withPurchaseTiming(chapters: ReportChapter[], plan: InterpretationPlan, targetedProduct01 = true, rootCauseFix = true) {
  const guides = chapters.some(item => !item.id.startsWith('month-') && item.id !== 'next-moves') ? questionGuides(plan) : {}
  const written = customerNarrative(plan,targetedProduct01,rootCauseFix), timing = purchaseTimingSections(plan,targetedProduct01,rootCauseFix)
  return chapters.map(item => {
    const added = written[item.id]
    if (!added) return item
    const body = added.lines.map(line => line.en).flatMap(shortParagraphs)
    const paragraphs = body.slice(1)
    if(!paragraphs.length) paragraphs.push(added.action.en)
    let lead = body[0]
    if(plan.kind==='career'){
      const answer=labelledParagraph('Direct answer',lead)
      lead=answer[0]
      if(answer.length>1)paragraphs.unshift(...answer.slice(1))
      if(paragraphs.length&&!['work-chapters','feedback-and-boundaries'].includes(item.id)&&!/^Reading basis:|^About this reading:/.test(paragraphs[0])){
        paragraphs.splice(0,1,...labelledParagraph('What this means for you',paragraphs[0]))
      }
      if(item.id==='feedback-and-boundaries'&&paragraphs.length){
        paragraphs.splice(0,1,...labelledParagraph('Important timing',paragraphs[0]))
      }
      if(item.id==='career-plan'&&paragraphs.length>1){
        const timingIndex=paragraphs.findIndex(text=>/\b(?:19|20)\d{2}\b/.test(text))
        if(timingIndex>=0)paragraphs.splice(timingIndex,1,...labelledParagraph('Important timing',paragraphs[timingIndex]))
        const last=paragraphs.length-1
        paragraphs.splice(last,1,...labelledParagraph('Bottom line',paragraphs[last]))
      }
    }
    // Keep the selected answer with its existing source. Shared chapters can
    // answer two different questions, e.g. a trigger and a response.
    const entries = BUYER_QUESTIONS[plan.kind].flatMap(question => {
      const source = question.role === 'year-priority' ? 'annual-theme' : question.source
      const copy = guides[question.id]
      return copy && item.id === source ? [[question.id, copy] as const] : []
    })
    return { ...item, ...(entries.length ? { questionGuides: Object.fromEntries(entries) } : {}), lead, paragraphs, evidence: [...new Set([...item.evidence, ...(timing[item.id]?.evidence ?? [])])],
      showGuidance: added.showGuidance, tryThis: added.action.en, guidance:{keepClose:[added.action.en],watchFor:[added.caution.en]} }
  })
}
function withStructuralEvidence(chapters: ReportChapter[], plan: InterpretationPlan) {
  const a = englishStructuralAssessment(plan.primary.strength), b = plan.partner ? englishStructuralAssessment(plan.partner.strength) : undefined
  const periodFacts = plan.kind==='wellbeing' ? [] : [...(plan.kind==='year'?plan.annual.slice(0,1):plan.annual),...plan.months].map(point=>customerEnglish(periodAssessment(plan.first,point.pillar,point.date,point.yearPillar).text))
  const partnerFacts = plan.kind==='compatibility' && plan.second ? plan.partnerAnnual.map(point=>customerEnglish(periodAssessment(plan.second!,point.pillar,point.date,point.yearPillar).text)) : []
  const facts = (item: ReturnType<typeof structuralAssessment>) => [...item.evidence, item.verdict, item.paragraphs[3], item.balanceText]
  return chapters.map((item, index) => index ? item : { ...item,
    paragraphs: item.paragraphs,
    evidence: [...item.evidence, ...periodFacts, ...partnerFacts, ...facts(a).map(text => b ? 'You: ' + text : text), ...resolutionEnglish(plan.primary.resolution).map(c => b ? 'You: ' + c.text : c.text), ...(b ? [...facts(b), ...resolutionEnglish(plan.partner!.resolution).map(c => c.text)].map(text => 'Your partner: ' + text) : [])],
  })
}
function distinctChapters(chapters: ReportChapter[]) {
  const seen = new Set(chapters.map(item=>item.lead))
  return chapters.map(item=>{
    const paragraphs=item.paragraphs.filter(text=>{if(seen.has(text))return false;seen.add(text);return true})
    if(!paragraphs.length)paragraphs.push(item.tryThis)
    return {...item,paragraphs}
  })
}
function focusFrom(chapters: ReportChapter[]) {
  const first = chapters[0], next = chapters[1] ?? first
  return { headline: first.lead, synthesis: next.lead, firstStep: first.tryThis, pauseIf: first.guidance.watchFor[0], review: 'Compare this traditional reading with the actual situation before making a consequential decision.', evidence: first.evidence.filter(fact=>!/^\d{4}-\d{2}-\d{2}:|^Reference|^Active cycle|^Assessment/.test(fact)).slice(0,5) }
}
function opportunityWindow(result: SajuResult, year: number, gods: string[], area: string) {
  const points = fiveYearPoints(result, year)
  const matching = points.filter(point => [point.god, point.innerGod].some(god => gods.includes(god)))
  const changed = points.filter(point => point.comparisons.some(item => item.index === 2 && item.found.some(pattern => pattern.type === '沖')))
  return [
    matching.length ? `In the checked ${year}–${year + points.length - 1} window, ${matching.map(point => point.date.slice(0, 4)).join(', ')} carry the relationships relevant to ${area}. These are dates with a matching topic, not promises that the event will occur.` : `No sampled year in the checked ${year}–${year + points.length - 1} window carries the selected relationships for ${area}. The report does not invent a favourable year to fill the gap.`,
    changed.length ? `The birth-month pillar meets a clash at the ${changed.map(point => point.date.slice(0, 4)).join(', ')} annual references. A changed role, schedule or working arrangement is a possible expression; the comparison cannot establish a resignation, dismissal or business move.` : 'No birth-month clash is recorded at the annual reference points in this window. A real change can still occur without that particular structural signal.',
  ]
}
function buildSoloChapters(kind: 'complete' | 'career' | 'business' | 'wellbeing' | 'love', result: SajuResult, year: number) {
  const a = natalAnalysis(result), month = godText(a.month.stemSipsin), inner = godText(a.month.branchSipsin), relationship = RELATIONSHIP_PROFILES[a.day.pillar.branch]
  const money = wealth(result), pattern = natalPatterns(result)
  const hiddenFacts = a.hidden.map(item => `${item.stem} within ${item.source}: ${item.god} (${godText(item.god).name}).`)
  const make = (id: string, title: string, ps: string[], evidence: string[], caution: string, action: string, icon?: string) => section(id, title, ps, evidence, caution, action, icon)
  if (kind === 'love') {
    const dayLink = pattern.pairs.filter(item => item.facts.includes('/ day') || item.facts.startsWith('Birth day'))
    const fiveYears = fiveYearPoints(result, year, 10)
    return [
      make('love-style', 'How Do You Approach Love?', [`Your day-stem image is ${STEMS[a.day.pillar.stem].name}, traditionally associated with ${PERSONAL_PROFILES[a.day.pillar.stem].focus}. In close relationships, this may shape how you begin and what you need to feel respected.`, `The birth-day branch adds ${godText(a.day.branchSipsin).name}. ${godText(a.day.branchSipsin).love}`, `The birth month brings ${month.name} into the public side of life; ${inner.name} sits in its less visible routine. Work demands can therefore affect how much time and attention remain for a relationship.`], [...chartFacts(result, [1, 2]), ...a.facts], relationship.friction, 'Compare this description with how you actually respond when someone asks for closeness or space.', 'love'),
      make('love-needs', 'What Helps You Feel Secure in a Relationship?', [`The day-branch relationship image points to ${relationship.need}. ${relationship.headline}`, `A useful form of care for this pattern is ${relationship.keepClose[0]}. It describes a possible preference, not a requirement every partner must meet in exactly the same way.`, `Your day-stem need is ${PERSONAL_PROFILES[a.day.pillar.stem].need}. This is a separate layer from the day branch: your personal pace and your close-relationship needs may not always be identical.`], chartFacts(result, [1]), relationship.friction, 'Say what the need looks like in one specific, ordinary situation.', 'love'),
      make('love-attraction', 'What Kind of Connection Draws You In?', [`Your chart pairs a ${STEMS[a.day.pillar.stem].name} day-stem image with a ${godText(a.day.branchSipsin).name} day-branch relationship theme. The first describes your personal starting point; the second focuses the traditional reading on close bonds.`, `The attraction pattern may be strongest when a connection allows ${PERSONAL_PROFILES[a.day.pillar.stem].focus} while also making room for ${relationship.need}.`, `The birth-month role is ${month.name}. ${month.work} This can influence which people and commitments receive your attention, without proving who you will meet.`], [...chartFacts(result, [1, 2]), ...a.facts], relationship.friction, 'Notice whether a new connection fits your day-to-day needs as well as its initial appeal.', 'love'),
      make('love-friction', 'Where Can Relationships Feel Difficult?', [`The recurring tension named by the day branch is ${relationship.friction}. ${godText(a.day.branchSipsin).pressure}`, `A second pressure can come from the difference between the visible birth-month role (${month.name}) and its underlying routine (${inner.name}). When work or family duties grow, relationship time may be affected in a different way from emotional compatibility.`, ...dayLink.map(item => item.text)], [...chartFacts(result), ...pattern.facts], 'A traditional pattern does not establish that a conflict has happened or will happen.', 'Describe the actual situation before deciding that it represents a lasting relationship pattern.', 'patterns'),
      make('love-patterns', 'What Does Your Chart Show About Close Bonds?', [`The day branch is the chart position traditionally used here for private life and close relationships. Its principal relationship is ${godText(a.day.branchSipsin).name}; ${godText(a.day.branchSipsin).love}`, ...structural(result), `The checked chart contains ${a.hidden.filter(item => ['正官', '偏官', '正財', '偏財', '正印', '偏印', '比肩', '劫財', '食神', '傷官'].includes(item.god)).length} hidden-stem entries across available pillars. These are supporting context, not separate votes about a partner or marriage.`], [...chartFacts(result), ...pattern.facts, ...hiddenFacts], 'This reading describes one birth chart and cannot describe an unprovided partner.', 'Use another person’s real words and actions to understand their side of the relationship.', 'patterns'),
      make('love-timing', 'When May Relationship Priorities Shift?', [...cycles(result, year, 'love').slice(0, 2), ...yearFlow(result, year, 'love', 10)], [...cycleFacts(result, year), ...timelineFacts(result, year, 10)], 'A timing marker is a period to reflect on; it does not predict meeting, marriage or separation.', 'Read each year’s relationship theme alongside actual changes in work, responsibilities and availability.', 'timeline'),
      make('love-outlook', 'How Can You Build a Relationship That Fits You?', [`A relationship that fits this chart’s traditional imagery makes room for ${relationship.need} and the personal need for ${PERSONAL_PROFILES[a.day.pillar.stem].need}.`, `The main friction to recognise is ${relationship.friction}. It may be easier to discuss this early than to treat it as a verdict about compatibility.`, ...fiveYears.map(point => `${point.date.slice(0, 4)}: ${godText(point.god).love}${point.clash.length ? ` A recorded clash touches the ${point.clash.map(item => POSITION[item.index]).join(' and ')} birth pillar; consider how that area affects time and responsibilities.` : point.active.length ? ` A recorded pair pattern touches the ${point.active.map(item => POSITION[item.index]).join(' and ')} birth pillar; see the evidence for the specific relationship.` : ' No pair pattern is recorded at this annual reference.'}`)], [...chartFacts(result), ...cycleFacts(result, year), ...timelineFacts(result, year, 10)], 'The chart cannot promise a particular relationship outcome or replace mutual consent and safety.', 'Keep the conclusion personal: name what supports you and what you need to discuss.', 'next-moves'),
    ]
  }
  if (kind === 'career') {
    const moneyMarkers = [...a.visible.filter(item => ['正財', '偏財'].includes(item.god)).map(item => `${godText(item.god).name} at ${item.source}`), ...a.hidden.filter(item => ['正財', '偏財'].includes(item.god)).map(item => `${godText(item.god).name} within ${item.source}`)]
    const strengthFacts = structuralFacts(result), strength = englishStructuralAssessment(strengthFacts)
    const present = new Set([...a.visible.map(item => item.god), ...strengthFacts.hidden.filter(item => item.principal).map(item => item.god)])
    const employeeSignals = [
      ...(['正官', '偏官'].filter(god => present.has(god)).map(god => `${godText(god).name} appears in the checked chart positions. ${godText(god).work}`)),
      ...(['正印', '偏印'].filter(god => present.has(god)).map(god => `${godText(god).name} also appears. ${godText(god).work}`)),
      ...(!['正官', '偏官', '正印', '偏印'].some(god => present.has(god)) ? ['Formal authority and resource support are not prominent in the checked principal positions. This does not rule out employment.'] : []),
    ]
    const independentSignals = [
      ...(['食神', '傷官'].filter(god => present.has(god)).map(god => `${godText(god).name} is present. ${godText(god).business}`)),
      ...(['正財', '偏財'].filter(god => present.has(god)).map(god => `${godText(god).name} is present. ${godText(god).business}`)),
      ...(['比肩', '劫財'].filter(god => present.has(god)).map(god => `${godText(god).name} is present. ${godText(god).business}`)),
      ...(!['食神', '傷官', '正財', '偏財', '比肩', '劫財'].some(god => present.has(god)) ? ['No clear output, money or peer route is established from the checked principal positions. This does not rule out independent work.'] : []),
    ]
    const tenYears = fiveYearPoints(result, year, 10)
    const turningCycles = cycles(result, year).slice(0, 2)
    return [
      make('working-style', 'Your Career & Money at a Glance', [`Your Day Master is ${STEMS[a.day.pillar.stem].name}; its traditional image centres on ${PERSONAL_PROFILES[a.day.pillar.stem].focus}. The career picture is led by ${month.name} in the visible birth-month stem${a.month.stemSipsin === a.month.branchSipsin ? ', repeated in the month branch’s principal stem' : `, while ${inner.name} sits beneath it in the month branch`}.`, `The money markers checked here are ${moneyMarkers.length ? moneyMarkers.join('; ') : 'not directly visible in the main positions or hidden stems checked here'}. This describes where money themes sit, not earning capacity.`, `The day-strength finding is: ${strength.tendency}. ${strength.verdict}`, `Three chart themes to keep in view: ${month.name} in the public work role; ${inner.name} in the daily routine; ${moneyMarkers.length ? moneyMarkers.join(' and ') : 'income depends on skills, terms and opportunities beyond a direct money marker'}.`], [...chartFacts(result), ...a.facts, ...strength.evidence], month.pressure, 'Read the visible role, the less visible routine and the income markers as separate layers.', 'career'),
      make('money-commitments', 'How Are You Built to Make Money?', [...money, `The direct markers are ${moneyMarkers.length ? moneyMarkers.join('; ') : 'not established in the checked placements'}. A direct marker can be visible or hidden; neither is a wealth score.`, `The chart also contains ${[...present].filter(god => ['食神', '傷官', '比肩', '劫財', '正官', '偏官', '正印', '偏印'].includes(god)).map(god => godText(god).name).join(', ') || 'no other checked principal relationship'} around the money pattern. These describe skills, support, responsibility or shared resources that may connect to earning.`, 'The practical distinction is between earning activity and money kept after costs, commitments and time. The chart does not calculate a salary, profit or investment result.'], [...a.facts, ...hiddenFacts, ...strength.evidence], 'A missing money marker does not mean an inability to earn. A present one does not guarantee wealth.', 'Separate regular pay, project income, necessary costs and shared commitments when reviewing an actual opportunity.', 'money'),
      make('two-work-layers', 'What Career Suits You Best?', [`The visible work role is ${month.name}. ${month.work}`, `The daily work underneath it is ${inner.name}. ${inner.work}`, `Your Day Master points to ${PERSONAL_PROFILES[a.day.pillar.stem].focus} and works best with ${PERSONAL_PROFILES[a.day.pillar.stem].need}. This describes a working condition to look for, not a single job title.`, `Possible tasks should be read from those patterns: ${month.name} work in the public role and ${inner.name} in the daily routine. The two should fit together in the same position, or the gap between a title and its real tasks may become the main frustration.`], [...chartFacts(result, [1, 2]), ...a.facts], inner.pressure, 'Compare an ordinary week of tasks, decision authority and compensation with the two month-pillar relationships.', 'career'),
      make('proof-of-skill', 'Employment or Business?', [`For structured employment, the checked chart shows ${employeeSignals.join(' ')}`, `For independent work, the checked chart shows ${independentSignals.join(' ')}`, `The birth-month public role is ${month.name}; its daily layer is ${inner.name}. A business still needs that delivery routine, plus customer acquisition and cost management. Employment supplies a role and terms only when the actual contract does.`, `This reading does not force a yes-or-no verdict. ${strength.balanceText} Compare autonomy, reliable support, customer demand, workload and who carries financial risk.`], [...chartFacts(result, [2, 3]), ...a.facts, ...strength.evidence], 'A chart cannot establish market demand, a suitable employer, business profit or the conditions of a real contract.', 'Test independent work on a small scale with clear delivery, payment and cost terms.', 'career'),
      make('employment-v-business', 'Employment or Business?', [`The chart shows two different groups of work signals. For structured employment, the evidence is ${employeeSignals.join(' ')}`, `For independent work, the evidence is ${independentSignals.join(' ')}`, `The birth-month public role remains ${month.name}; its daily layer is ${inner.name}. A business would still require the same delivery routine, with the added responsibility of finding customers and managing costs. Employment provides a role and terms only when the real contract supplies them.`, `This reading does not force a yes-or-no verdict. ${strength.balanceText} Compare actual autonomy, stable support, customer demand, workload and who carries financial risk before deciding.`], [...chartFacts(result, [2, 3]), ...a.facts, ...strength.evidence], 'A chart cannot establish market demand, a suitable employer, business profit or the conditions of a real contract.', 'Test a small version of independent work while keeping its costs, delivery and customer terms explicit.', 'career'),
      make('feedback-and-boundaries', 'Your Career & Money Turning Points', [`Your calculated ten-year layers are ${turningCycles.join(' ') || 'not available within the supported date range'}. Each is compared with the birth-month work pattern rather than labelled lucky or unlucky.`, ...opportunityWindow(result, year, ['正財', '偏財', '食神', '傷官', '正官', '偏官', '正印'], 'work responsibilities, skill-based income and financial commitments'), `A year that links with a career or money theme can also carry extra demands. The reason to highlight a period is the named relationship or clash between its calculated pillar, the birth chart and the active ten-year cycle. A change of job or income is not established by a symbol alone.`], [...chartFacts(result, [2, 3]), ...pattern.facts, ...cycleFacts(result, year), ...timelineFacts(result, year, 10)], month.pressure, 'Check any change against the actual work, pay, costs and the ten-year cycle active on its calculated start date.', 'timeline'),
      make('work-chapters', 'Your Next 10 Years', [...cycles(result, year), ...yearFlow(result, year, 'work', 10), ...tenYears.map(point => `${point.date.slice(0, 4)} money context: ${godText(point.god).money} ${point.money.length ? `Direct money relationship(s): ${point.money.map(god => godText(god).name).join(', ')}.` : 'No direct money relationship at this annual reference.'}`)], [...cycleFacts(result, year), ...timelineFacts(result, year, 10)], 'An annual theme is not an instruction to resign, borrow, invest or expect a pay rise.', 'Use the annual pillar, its interaction with your active cycle and the actual offer or obligation together.', 'timeline'),
      make('career-plan', 'Your Personal Success & Money Reading', [`The central work pattern is ${month.name} on the outside and ${inner.name} in the daily routine. Your strongest career fit is a real role that lets those two demands work together.`, `${money[0]} The key money question is where income is earned, how much additional work or responsibility it brings, and whether the actual terms leave room for the rest of life.`, `The overall capacity reading remains ${strength.tendency}. ${strength.balanceText}`, `Across work and money, the useful timing question is how an annual theme meets the active ten-year cycle and a real offer’s duties, compensation, costs and support. The full year-by-year reading above records the evidence for each comparison.`], [...chartFacts(result), ...a.facts, ...cycleFacts(result, year), ...timelineFacts(result, year, 10), ...strength.evidence], month.pressure, 'Make the career choice that fits your actual skills and gives responsibility, authority, time and compensation a clear relationship.', 'next-moves'),
    ]
  }
  if (kind === 'business') return [
    make('founder-style', 'Does Business Fit This Chart?', [`The business pattern is ${month.name}${a.month.stemSipsin === a.month.branchSipsin ? ', repeated in both birth-month layers' : ` with ${inner.name} underneath`}. ${month.business} This is a founder style, not a yes-or-no verdict on commercial success.`, `As a founder, your ${STEMS[a.day.pillar.stem].name} day-stem image points to ${PERSONAL_PROFILES[a.day.pillar.stem].focus}. A possible expression is how you set the direction and make decisions about your own offer; the image is not proof of entrepreneurial ability.`,
        `The personal working condition is ${PERSONAL_PROFILES[a.day.pillar.stem].need}. In a business, that needs room in delivery and customer communication as well as in the original idea.`,
        `The founder’s public role comes through ${month.name}; the delivery routine underneath it comes through ${inner.name}. ${inner.business}`], chartFacts(result), month.pressure, 'Assess the offer and delivery model separately from the wish to work for yourself.', 'personality'),
    make('offer-test', 'Starting a Business', [`The starting-business pattern is ${month.name}. ${month.business}`, `The delivery layer adds ${inner.name}. ${inner.business}`, `The clearest caution before launch is ${month.pressure}. The chart’s money picture is: ${money[0]}`, ...opportunityWindow(result, year, ['食神', '傷官', '正財', '偏財'], 'making an offer, producing a service and handling customers'), 'These relationships describe activity around a launch. Demand, permissions, costs and the ability to deliver remain real conditions; the chart does not calculate a successful launch date.'], [...chartFacts(result, [2]), ...timelineFacts(result, year)], inner.pressure, 'Define what a first customer receives and what the first delivery requires.', 'career'),
    make('team-decisions', 'Partners, Staff and Ownership', [`Your wider-group relationship is ${godText(result.pillars[3].stemSipsin).name}. ${godText(result.pillars[3].stemSipsin).business}`, `The birth chart repeats ${a.repeated.map(item => godText(item.god).name).join(' and ')} most often in the checked positions. Repetition can make that way of handling a team more persistent; it does not decide who should own the business.`, ...structural(result)], [...chartFacts(result, [3, 2]), ...pattern.facts], 'This one-person chart does not calculate a co-founder match, an equity split or a company chart.', 'Define decision rights, money ownership and the work each person is responsible for.', 'social'),
    make('delivery-capacity', 'Business Money and Capacity', [...money, month.business], [...a.facts, ...hiddenFacts], 'Turnover, profit and cash available are different quantities; no chart symbol supplies their values.', 'Use actual delivery costs, collection dates and outstanding obligations before increasing orders.', 'money'),
    make('customer-communication', 'Expanding Your Business', [`Expansion is easier to manage when the public role of ${month.name} is matched by the daily delivery routine of ${inner.name}. ${inner.business}`, `The work pattern to examine before adding an offer is ${month.name}: ${month.business} This describes your approach to the work, not a promise of customer demand.`, `Expansion puts the pressure of ${month.pressure} beside the less visible pressure of ${inner.pressure}. More orders can enlarge the workload as well as the opportunity, so check delivery time and follow-up capacity before growing.`], [...chartFacts(result, [2]), ...hiddenFacts, ...timelineFacts(result, year)], month.pressure, 'Check the delivery promise, deadline, revision limits and who owns follow-up before adding an offer.', 'social'),
    make('business-chapters', 'Expansion and Caution in the Timing Layers', [...cycles(result, year, 'business'), ...yearFlow(result, year, 'business')], [...cycleFacts(result, year), ...timelineFacts(result, year)], 'An opportunity-money year is not proof of demand; a clash year is not proof of failure.', 'Expand only when demand, delivery capacity and cash obligations support the commitment.', 'timeline'),
    make('business-plan', 'Business Periods to Handle With Care', [`The natal business caution is ${month.pressure}; the delivery layer adds ${inner.pressure}. These are distinct pressure points in the same business pattern.`, ...fiveYearPoints(result, year).map(point => { const reading = periodAssessment(result, point.pillar, point.date); return `${point.date.slice(0, 4)}: ${reading.text} The business issue to examine is ${godText(point.god).pressure}.` }), 'A year can contain both commercial activity and structural friction. This report keeps those together instead of calling a busy business year automatically fortunate.'], [...chartFacts(result), ...timelineFacts(result, year)], inner.pressure, 'Compare actual delivery capacity and outstanding obligations before making a larger commitment.', 'next-moves'),
  ]
  if (kind === 'wellbeing') return [
    make('everyday-pace', 'Temperament and Everyday Pace', [...style(result), month.balance], chartFacts(result), 'These are temperament images, not a diagnosis or a description of symptoms.', 'Use a familiar ordinary day to assess which demands fit your pace and which create strain.', 'personality'),
    make('visible-elements', 'The Five-Element Picture', elementPicture(result), [...chartFacts(result, [0, 1, 2, 3]), ...hiddenFacts], 'Element counts do not establish health, deficiency, a useful element or a remedy.', 'Keep visible counts, seasonal context and hidden roots separate when reading the diagram.', 'balance'),
    make('workload-rhythm', 'Where Daily Strain Builds', [`In everyday life, ${month.balance}`, ...(a.month.stemSipsin === a.month.branchSipsin ? [] : [inner.balance]), `The pressure to watch is ${month.pressure}. ${a.month.stemSipsin === a.month.branchSipsin ? 'This theme appears in both parts of your birth-month reading, so it may keep coming up in your routine.' : `Another pressure is ${inner.pressure}. Switching between these demands can feel different from simply having more work.`}`, `The themes that appear most often are ${a.repeated.map(item => godText(item.god).name).join(' and ')}. Repetition helps us describe your chart; it does not measure stress or mental health.`], [...chartFacts(result, [2]), ...a.facts], 'A chart reading cannot determine whether tiredness or distress has a medical cause.', 'Separate workload, interruption and personal expectations when deciding what to change.', 'career'),
    make('support-and-space', 'Relationships, Support and Boundaries', [`In close relationships, your chart points to ${relationship.need}. ${relationship.headline}`, `The traditional friction is ${relationship.friction}. In daily life, this can become a mismatch between the support offered and the space or reassurance wanted.`, ...structural(result)], [...chartFacts(result, [1, 3]), ...pattern.facts], 'A relationship symbol does not establish what someone feels or whether a relationship is safe.', 'Name the kind of support wanted and the decisions that remain yours.', 'love'),
    make('balance-week', 'Your Everyday Strengths and Blind Spots', [`Your natural advantage is ${PERSONAL_PROFILES[a.day.pillar.stem].strength}`, `Under pressure, watch for ${PERSONAL_PROFILES[a.day.pillar.stem].watchFor[0].charAt(0).toLowerCase() + PERSONAL_PROFILES[a.day.pillar.stem].watchFor[0].slice(1)}`, `In everyday activity, ${month.name} adds this pattern: ${month.balance}`, `The less visible routine brings ${inner.name}. ${inner.balance}`, `In relationships, ${relationship.need} matters, while ${relationship.friction} is the repeating tension to notice. These are temperament interpretations, not a medical or psychological assessment.`], [...chartFacts(result), ...timingPoint(result, year).facts], 'No colour, number, object or element-based purchase is required to correct this chart.', 'Choose a routine and form of support that fit an ordinary day, without turning the reading into a health prescription.', 'next-moves'),
  ]
  return [
    make('personality', 'Your Overall Life Pattern', [`Your core personal tendency is ${PERSONAL_PROFILES[a.day.pillar.stem].focus}. In practical life, the birth month puts particular emphasis on ${month.name}; your close-relationship layer adds ${godText(a.day.branchSipsin).name}. These are separate parts of your chart, so work style does not define your whole personality.`, ...style(result), ...emphasis(result)], [...chartFacts(result), ...a.facts, ...hiddenFacts], month.pressure, 'Read the personal style together with the work and hidden layers, rather than treating one symbol as the whole person.'),
    make('career', 'Career Direction and Public Responsibility', [`The career direction centres on ${month.name}. ${month.work}`, `The routine underneath it is ${inner.name}. ${inner.work}`, `The year stem adds ${godText(result.pillars[3].stemSipsin).name} in the wider-group layer. ${godText(result.pillars[3].stemSipsin).work}`, `The central career tension is ${month.pressure}. A suitable field still needs a role with enough authority, training and compensation for its responsibilities.`], chartFacts(result, [2, 3]), month.pressure, 'Assess the daily role and its conditions alongside your real qualifications.', 'career'),
    make('money', 'Money Pattern and Financial Responsibilities', money, [...a.facts, ...hiddenFacts], 'No traditional money relationship guarantees earnings, property or investment returns.', 'Separate regular income, variable opportunities and shared obligations using actual figures.', 'money'),
    make('love', 'Love, Commitment and Close Relationships', [`Your chart's close-relationship pattern points to ${godText(a.day.branchSipsin).name}. ${godText(a.day.branchSipsin).love}`, `The branch image points to ${relationship.need}. ${relationship.headline}`, `The friction to recognise is ${relationship.friction}. A possible everyday expression is one person offering the kind of care they value while the other is waiting for a different response.`, ...natalPatterns(result).pairs.filter(item => item.facts.includes('/ day') || item.facts.startsWith('Birth day')).map(item => item.text), 'This is your side of a relationship reading. It cannot establish another person’s feelings, promise marriage or determine the timing of a relationship without additional assumptions.'], chartFacts(result, [1]), relationship.friction, 'Judge the relationship by actual behaviour, mutual consent and how both people respond.', 'love'),
    make('social', 'Your Strengths and Blind Spots', [`Your personal strength in this reading is ${PERSONAL_PROFILES[a.day.pillar.stem].strength}`, `A blind spot to notice is ${PERSONAL_PROFILES[a.day.pillar.stem].watchFor[0].charAt(0).toLowerCase()+PERSONAL_PROFILES[a.day.pillar.stem].watchFor[0].slice(1)}`, `At work, ${month.name} gives this strength a setting: ${month.work} The pressure is ${month.pressure}.`, `Around other people, ${godText(result.pillars[3].stemSipsin).name} adds ${godText(result.pillars[3].stemSipsin).meaning}. A useful contribution can become a burden when it turns into the role you are always expected to carry.`, `In private life, the need is ${relationship.need}; the friction is ${relationship.friction}. The same person can handle a public role well and still need a different kind of support at home.`], [...chartFacts(result, [1, 2, 3]), ...a.facts], godText(result.pillars[3].stemSipsin).pressure, 'Distinguish a strength you choose to use from a role other people keep assigning to you.', 'social'),
    make('life-challenges', 'The Challenge That Can Follow You Through Life', [`Your day-stem pattern is ${PERSONAL_PROFILES[a.day.pillar.stem].headline.toLowerCase()}. The recurring challenge is noticing when that quality has stopped helping and choosing a different response.`, `At work, your birth-month pattern centres on ${month.name}: ${month.work} Its daily routine adds ${inner.name}: ${inner.work}`, `In close relationships, the day branch ${a.day.pillar.branch} points to ${relationship.need}. The tension to watch is ${relationship.friction}; it can arise when the support offered differs from the support wanted.`], [...chartFacts(result, [1, 2]), ...a.facts, ...pattern.facts], relationship.friction, 'Notice when a useful strength has turned into a role you feel unable to put down.', 'patterns'),
    make('balance', 'Elements, Temperament and Daily Balance', [`Your most important life insight is that ${PERSONAL_PROFILES[a.day.pillar.stem].strength.toLowerCase()} is most useful when it serves a work pattern built around ${month.name.toLowerCase()}: ${month.work} In private life, your day-branch marker ${a.day.pillar.branch} points to ${relationship.need}. Your chart asks you to make room for both your public contribution and this private need.`, `A useful balance is ${PERSONAL_PROFILES[a.day.pillar.stem].balance}`, `In everyday work, your birth-month pattern brings ${month.name.toLowerCase()} to the foreground. ${month.balance} ${a.month.stemSipsin === a.month.branchSipsin ? 'The same relationship appears in both checked month layers, so this theme is repeated rather than a separate second demand.' : `The underlying routine adds ${inner.name.toLowerCase()}: ${inner.balance}`}`, `In close relationships, your birth-day branch suggests ${relationship.need}. This is a different need from the demands of your public role, and it may explain why doing well at work does not always feel like personal balance.`, ...elementPicture(result)], [...chartFacts(result, [0, 1, 2, 3]), ...a.facts], 'This is a symbolic temperament reading, not a physical or mental health assessment.', 'Compare the work demands and private needs described here with your actual week; do not treat element counts as a remedy.', 'balance'),
    make('patterns', 'Where Life May Change Direction', [`The structural change signals need to be read by the area they touch. The month layer concerns work and routine; the day layer concerns personal choices and close relationships. A signal in one area does not automatically describe every part of life.`, ...opportunityWindow(result, year, ['正官', '偏官', '正財', '偏財'], 'responsibility, work and money-related decisions'), ...cycles(result, year).slice(0, 1), 'The annual timeline below shows each calculated comparison separately. A recorded combination can draw an arrangement together, while a clash can expose competing demands; neither supplies a guaranteed turning-point event.'], [...pattern.facts, ...cycleFacts(result, year), ...timelineFacts(result, year)], 'A change signal does not prove a future loss, separation or illness.', 'Separate what may change in work, money or a close relationship before treating it as an all-or-nothing life decision.', 'timeline'),
  ]
}
function annualChapters(result: SajuResult, year: number, periodStart?: string) {
  const start = periodStart ? parseCalendarMonth(periodStart) : { year, month: 1 }
  if (!start) throw new Error('Invalid twelve-month window start')
  const point = timingPoint(result, start.year), annualAssessment = periodAssessment(result, point.pillar, point.date), a = natalAnalysis(result), g = godText(point.god), inner = godText(point.innerGod)
  const monthlyPoints = Array.from({ length: 12 }, (_, index) => {
    const absolute = start.month - 1 + index, monthYear = start.year + Math.floor(absolute / 12), month = absolute % 12 + 1
    return { year: monthYear, month, point: monthlyPoint(result, monthYear, month) }
  })
  const months: ReportMonth[] = monthlyPoints.map(({ year: monthYear, month, point: p }, index) => {
    const assessment = periodAssessment(result, p.pillar, p.date, p.yearPillar), mg = godText(p.god), mi = godText(p.innerGod)
    const label = new Date(Date.UTC(monthYear, month - 1, 15)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    const paragraphs = [
      `${label}: ${mg.name}${p.god === p.innerGod ? ' repeats in both reference layers' : ` is visible, with ${mi.name} underneath`}. ${p.clash.length ? `A clash touches the birth ${p.clash.map(item => POSITION[item.index]).join(' and ')} pillar${p.clash.length > 1 ? 's' : ''}, adding competing demands.` : p.active.length ? 'A recorded pair relationship adds a link or friction theme.' : 'No direct pair link is recorded for the available birth pillars.'}`,
      `Work: ${mg.work} ${p.god === a.month.stemSipsin ? 'This repeats a familiar birth-month theme.' : `This adds a different demand to your ${godText(a.month.stemSipsin).name} work pattern.`}`,
      `Money: ${mg.money} ${p.money.length ? 'A direct money relationship is present; this marks activity, not a favourable result.' : 'No direct money relationship appears in these two layers; that does not rule out income.'}`,
      `Relationships: ${mi.love} ${p.comparisons[1]?.text ?? ''}`,
      `${assessment.text} Main caution: ${mg.pressure}${p.god !== p.innerGod ? `; the underlying ${mi.name} layer adds ${mi.pressure}` : ''}. The pillar ${p.pillar} is sampled on ${p.date}, not assigned to every day of the month.`,
    ]
    return { ...section(`month-${index + 1}`, label, paragraphs, [...p.facts, ...assessment.evidence], mg.pressure, 'Check a real agreement, obligation or change against the specific reference evidence.', 'timeline'), label, referenceDate: p.date, pillar: p.pillar, yearPillar: p.yearPillar }
  })
  const moneyMonths = months.filter((_, i) => monthlyPoints[i].point.money.length).map(item => item.label)
  const clashMonths = months.filter((_, i) => monthlyPoints[i].point.clash.length).map(item => item.label)
  const monthAssessments = months.map((month, index) => ({ month, assessment: periodAssessment(result, month.pillar, month.referenceDate, month.yearPillar), point: monthlyPoints[index].point }))
  const annualBackgrounds = [...new Set(monthlyPoints.map(item => item.year))].map(monthYear => {
    const coveredMonths = monthlyPoints.filter(item => item.year === monthYear)
    const annualPoint = timingPoint(result, monthYear), stem = godText(annualPoint.god), branch = godText(annualPoint.innerGod)
    const monthLabel = (item: typeof monthlyPoints[number]) => humanMonth(`${item.year}-${String(item.month).padStart(2, '0')}-15`)
    const range = coveredMonths.length
      ? `${monthLabel(coveredMonths[0])} through ${monthLabel(coveredMonths.at(-1)!)}`
      : String(monthYear)
    return `${range} (the ${monthYear} annual reference): ${stem.name} with ${branch.name}. ${stem.meaning}`
  })
  const windowLabel = `${months[0].label} to ${months[11].label}`
  const supportiveMonths = monthAssessments.filter(item => ['potential-support', 'potential-outlet'].includes(item.assessment.direction) && !item.assessment.tension)
  const carefulMonths = monthAssessments.filter(item => item.assessment.tension || item.assessment.direction === 'added-demand')
  const chapters = [
    section('annual-theme', 'The Main Direction of the Year', [`Your clearest work theme is: ${g.work} In close relationships, ${inner.love} The twelve-month window runs from ${windowLabel}; the annual themes shift during that period.`, ...annualBackgrounds, `At the opening comparison, ${g.name} sets the first theme. ${g.meaning.charAt(0).toUpperCase() + g.meaning.slice(1)} is a topic to consider, not an overall good-or-bad luck rating.`, `${point.god === a.month.stemSipsin ? 'This repeats your birth-month work theme.' : `This adds a different demand to your natal ${godText(a.month.stemSipsin).name} work theme.`}`, annualAssessment.text, ...point.active.map(item => item.text), `Across these twelve months, direct money relationships appear in ${moneyMonths.join(', ') || 'none of the months'}. Recorded clashes against available birth pillars occur in ${clashMonths.join(', ') || 'none of the months'}. These are topics and structural signals, not lists of profitable or unlucky months. Each monthly entry uses its own calendar-year pillar and solar-term reference.`], [...point.facts, ...annualAssessment.evidence, ...monthlyPoints.flatMap(item => item.point.facts)], g.pressure, 'Read the annual themes alongside your natal work relationship and each month’s reference.', 'personality'),
    section('annual-work', 'Work, Recognition and Changing Demands', [`The opening work theme is ${g.name}. ${g.work}`, `The underlying opening layer is ${inner.name}. ${inner.work}`, ...annualBackgrounds.slice(1), `Your natal work stem remains ${godText(a.month.stemSipsin).name}. ${godText(a.month.stemSipsin).work}`, `A role change, promotion or dismissal is not established by these relationships; they identify the kind of demand to examine.`], [...chartFacts(result, [2]), ...point.facts, ...monthlyPoints.map(item => item.point.facts[0])], g.pressure, 'Check the actual remit, resources and recognition attached to a new responsibility.', 'career'),
    section('annual-money', 'Money Themes and Their Monthly References', [`At the opening reference: ${g.money}`, `Underlying opening layer: ${inner.money}`, ...annualBackgrounds.slice(1), wealth(result)[0], `Direct money relationships appear in ${moneyMonths.join(', ') || 'none of the twelve months'}. Their presence names a topic; it does not measure profit. Their absence does not predict financial difficulty.`], [...point.facts, ...a.facts, ...monthlyPoints.flatMap(item => item.point.facts)], 'Do not use a symbolic month label to choose an investment, borrowing or an unaffordable commitment.', 'Use confirmed income, costs and the actual terms of an offer for financial decisions.', 'money'),
    section('annual-connections', 'Relationships and the Private-Life Layer', [`The annual stem brings ${g.name}. ${g.love}`, `The principal annual branch stem brings ${inner.name}. ${inner.love}`, point.comparisons.find(item => item.index === 1)!.text, `Your birth chart still points to ${RELATIONSHIP_PROFILES[a.day.pillar.branch].need}. The annual pattern adds a temporary comparison; it does not replace the natal relationship layer or tell us how another person feels.`], [...chartFacts(result, [1]), ...point.facts], 'A day-pillar clash does not establish separation, and a combination does not establish marriage.', 'Separate changes to shared time or responsibilities from assumptions about someone’s feelings.', 'love'),
    section('annual-cycle-context', 'Months With More Support', [supportiveMonths.length ? `${supportiveMonths.map(item => item.month.label).join(', ')} show a potentially supportive balance between the natal chart, active cycle and monthly reference without a separate checked friction signal. These are conditional opportunities, not guaranteed good months.` : 'No month meets the checks needed for us to call it easier. Your chart may point in different directions, or the shorter and longer periods may bring competing demands. The monthly reading below explains the themes we can support.', ...supportiveMonths.map(item => `${item.month.label} (${item.month.referenceDate}): ${godText(item.point.god).name} with ${godText(item.point.innerGod).name}. The balance reading points to ${item.assessment.direction === 'potential-support' ? 'added support' : 'an outlet for existing support'}, with no separate checked friction signal.`), ...cycles(result, year).slice(0, 1), 'These months reflect the separate support check; a month can still carry a specific money opportunity or require care under another check. The monthly chapters explain each distinction.'], [...cycleFacts(result, year), ...monthAssessments.flatMap(item => item.assessment.evidence)], 'These are representative points, not favourable dates for every day of a month.', 'Read an opportunity alongside the capacity and obligations it requires.', 'timeline'),
    section('annual-plan', 'Months That Need Extra Care', [carefulMonths.length ? `${carefulMonths.map(item => item.month.label).join(', ')} carry a checked friction signal or an added-demand reading. These references identify the kind of pressure to examine, not a prediction of a bad event.` : 'No monthly reference meets the stated friction or added-demand criteria. That does not certify a risk-free year; the reading leaves unsupported warnings out.', ...carefulMonths.map(item => `${item.month.label} (${item.month.referenceDate}): ${godText(item.point.god).name} with ${godText(item.point.innerGod).name}. ${item.assessment.tension ? 'A checked structural friction signal needs attention.' : 'The timing layers add demands to a chart that leans towards needing support.'}`), `The year’s personal caution is ${g.pressure}; the underlying layer adds ${inner.pressure}. A money topic and a clash can occur together, so activity and ease must not be confused.`, 'The twelve monthly chapters below retain their own actual pillars, work themes, financial commitments, relationship themes and cautions.'], [...point.facts, ...monthAssessments.flatMap(item => item.assessment.evidence)], g.pressure, 'Prioritise the real obligations and changing arrangements that match the stated chart evidence.', 'next-moves'),
  ]
  return { chapters, months }
}
function compatibilityChapters(first: SajuResult, second: SajuResult, year: number) {
  const a = natalAnalysis(first), b = natalAnalysis(second)
  const ab = relationGod(a.day.pillar.stem, b.day.pillar.stem), ba = relationGod(b.day.pillar.stem, a.day.pillar.stem)
  const ag = godText(ab), bg = godText(ba)
  const day = pairObservation(a.day.pillar.ganzi, b.day.pillar.ganzi, 'Birth-day comparison'), month = pairObservation(a.month.pillar.ganzi, b.month.pillar.ganzi, 'Birth-month comparison')
  const cross = a.available.flatMap(left => b.available.map(right => pairObservation(left.pillar.pillar.ganzi, right.pillar.pillar.ganzi, `Person A ${POSITION[left.index]} / Person B ${POSITION[right.index]}`)))
  const attraction = `Person A may look for ${ag.name} in this connection. For Person B, the stronger theme is ${bg.name}. The same relationship may feel different to each of you.`
  const bothFacts = [...chartFacts(first).map(fact => 'Person A: ' + fact), ...chartFacts(second).map(fact => 'Person B: ' + fact)]
  const needs = `Person A’s chart points to ${RELATIONSHIP_PROFILES[a.day.pillar.branch].need}. Person B’s chart points to ${RELATIONSHIP_PROFILES[b.day.pillar.branch].need}. ${a.day.pillar.branch === b.day.pillar.branch ? 'The branch theme matches, but the rest of the charts can still differ.' : 'The private-life themes differ, so the same gesture of care may not feel equally useful to both people.'}`
  const years = fiveYearPoints(first, year).map((p, i) => {
    const q = timingPoint(second, year + i)
    const firstFlow = periodAssessment(first, p.pillar, p.date), secondFlow = periodAssessment(second, q.pillar, q.date)
    return `${year + i}: Person A receives ${godText(p.god).name} with ${godText(p.innerGod).name}; Person B receives ${godText(q.god).name} with ${godText(q.innerGod).name}. ${p.comparisons.find(item => item.index === 1)!.text} For Person B: ${q.comparisons.find(item => item.index === 1)!.text} For Person A’s longer-cycle context: ${firstFlow.text} For Person B’s longer-cycle context: ${secondFlow.text} This compares the same year with both natal charts; it is not a combined marriage or separation forecast.`
  })
  return [
    section('two-styles', 'The Match: Attraction and Difference', [attraction, day.text, `Person A starts from ${STEMS[a.day.pillar.stem].name}; Person B starts from ${STEMS[b.day.pillar.stem].name}. ${a.day.pillar.stem === b.day.pillar.stem ? 'The same day stem gives a shared starting image, but it does not make your needs or histories identical.' : `Person A’s image is ${PERSONAL_PROFILES[a.day.pillar.stem].image}; Person B’s is ${PERSONAL_PROFILES[b.day.pillar.stem].image}.`}`, needs, 'The structural picture is more informative than a compatibility percentage: attraction, practical fit and the ability to handle disagreement are separate questions. No calculated score has been added.'], [...bothFacts, day.facts], 'A combination does not prove attraction, and a clash does not make someone a bad partner.', 'Compare the described difference with how both people actually make a shared decision.', 'personality'),
    section('two-directions', 'Why the Connection Feels Different to Each Person', [`For Person A, the connection brings ${ag.name}. ${ag.love}`, `For Person B, the connection brings ${bg.name}. ${bg.love}`, ab === ba ? 'Both directions produce the same traditional label. That makes the symbolic theme reciprocal; it does not establish equal feelings or equal effort.' : 'The two perspectives differ. One person may feel supported while the other feels challenged. Neither view, on its own, describes the whole relationship.', `Person A’s caution is ${ag.pressure}; Person B’s is ${bg.pressure}. In daily life, these can meet in a disagreement about who decides, who supports or who has already contributed enough.`], [`A → B: ${a.day.pillar.stem} comparing ${b.day.pillar.stem} = ${ab}.`, `B → A: ${b.day.pillar.stem} comparing ${a.day.pillar.stem} = ${ba}.`], 'Directional relationships do not tell us who loves more or who should have authority.', 'Give each person a separate account of the same interaction before deciding what it means.', 'patterns'),
    section('close-conversation', 'Closeness, Care and Private Friction', [needs, `For Person A: ${godText(a.day.branchSipsin).love}`, `For Person B: ${godText(b.day.branchSipsin).love}`, day.text, `The practical tension for Person A is ${RELATIONSHIP_PROFILES[a.day.pillar.branch].friction}; for Person B it is ${RELATIONSHIP_PROFILES[b.day.pillar.branch].friction}. Those are interpretations of the day-branch layer, not a record of what either person has done.`], [...bothFacts, day.facts], 'The chart cannot establish another person’s intentions or consent.', 'Name the form of care each person wants rather than using the chart to speak for them.', 'love'),
    section('shared-routine', 'Living and Organising Life Together', [`In everyday life, Person A's chart puts emphasis on ${godText(a.month.branchSipsin).name}. Person B's chart points to ${godText(b.month.branchSipsin).name}. This can affect how each of you handles tasks, time and responsibilities.`, `Person A: ${godText(a.month.branchSipsin).work}`, `Person B: ${godText(b.month.branchSipsin).work}`, month.text, day.found.some(item => item.type === '合') && month.found.some(item => item.type === '沖') ? 'The day layer combines while the month layer clashes. Attraction and attachment can therefore sit beside friction over schedules, duties or how a home is run; these are different layers of fit.' : day.found.some(item => item.type === '沖') && month.found.some(item => item.type === '合') ? 'The day layer clashes while the month layer combines. A workable routine can coexist with different private preferences; practical cooperation does not settle every emotional question.' : 'Compare private choices separately from the work of running a day together. The day and month checks describe different layers, even when their pattern labels happen to match.'], [...bothFacts, month.facts], 'A month-pillar pattern does not establish who actually does more work at home.', 'Make ownership of recurring tasks and the less visible follow-up explicit.', 'social'),
    section('shared-money', 'Shared Money and Different Priorities', [`Person A: ${wealth(first)[0]}`, `Person B: ${wealth(second)[0]}`, `From A’s side, the connection brings ${ag.name}. ${ag.money}`, `From B’s side, the connection brings ${bg.name}. ${bg.money}`, 'Money compatibility cannot be reduced to the presence of a money symbol. An actual shared cost needs agreement about contribution, ownership and what happens if one person’s circumstances change.'], [...a.facts.map(f => 'Person A: ' + f), ...b.facts.map(f => 'Person B: ' + f)], 'Do not use one person’s chart to decide their financial worth or entitlement to shared money.', 'Distinguish a gift, a loan and a shared expense before committing funds.', 'money'),
    section('chart-patterns', 'Where the Two Charts Connect and Conflict', [day.text, month.text, `Across all available pillars, ${cross.filter(item => item.found.length).length} of ${cross.length} pair comparisons contain a recorded relationship. These are overlapping structural checks, not independent votes or a compatibility score.`, ...cross.filter(item => item.found.length).slice(0, 4).map(item => item.text), 'The evidence lists every cross-chart pair. Incomplete three-branch punishment groups are not claimed from two branches alone, and an unknown hour contributes no guessed relationship.'], [day.facts, ...cross.map(item => item.facts)], 'The total number of patterns does not rank the relationship or predict its outcome.', 'Use the named pillars to distinguish private preferences, routine and wider obligations.', 'patterns'),
    section('support-each-other', 'How the Relationship Flow Changes Over Time', years, [...timelineFacts(first, year).map(f => 'Person A: ' + f), ...timelineFacts(second, year).map(f => 'Person B: ' + f)], 'One person’s annual pressure does not establish what will happen to the relationship.', 'Discuss how each person’s responsibilities and shared time change at the same reference year.', 'timeline'),
    section('shared-week', 'The Relationship Conclusion', [`The directional themes are ${ag.name} for Person A and ${bg.name} for Person B. The private-life comparison and the daily routine need to be assessed separately.`, day.text, month.text, needs, `The key directional cautions are ${ag.pressure} for Person A and ${bg.pressure} for Person B. The useful question is whether the actual relationship makes room for both people’s needs, rather than whether a symbol certifies the match.`], [...bothFacts, day.facts, month.facts], 'Use actual behaviour and safety to judge a relationship; no symbol overrides them.', 'Agree on one concrete difference in time, money or responsibility that both people can describe.', 'next-moves'),
  ]
}
export function buildTraditionalCategory(kind: FocusCategory, first: SajuResult, year: number, second?: SajuResult, periodStart?: string, periodTimezone?: string): CategoryReading {
  return buildTraditionalCategoryFromPlan(buildInterpretationPlan(kind, first, year, second, periodStart, periodTimezone))
}
export function buildTraditionalCategoryFromPlan(plan: InterpretationPlan): CategoryReading {
  if (plan.kind === 'complete') throw new Error('Use the complete-report writer for a complete plan')
  const { kind, first, second, referenceYear: year } = plan
  validateYear(year, first)
  if (kind === 'compatibility' && !second) throw new Error('Two birth charts are needed for compatibility')
  if (second) validateYear(year, second)
  const annual = kind === 'year' ? annualChapters(first, year, plan.periodStart) : undefined
  const chapters = distinctChapters(withStructuralEvidence(withPurchaseTiming(buyerOutline(kind, annual?.chapters ?? (kind === 'compatibility' ? compatibilityChapters(first, second!, year) : buildSoloChapters(kind as 'career' | 'business' | 'wellbeing' | 'love', first, year))), plan), plan))
  if (kind === 'wellbeing') {
    const reaction = PERSONAL_PROFILES[plan.primary.dayStem]?.pressure
    const workload = chapters.find(chapter => chapter.id === 'workload-rhythm')
    if (reaction && workload && !workload.paragraphs.includes(reaction)) workload.paragraphs.unshift(reaction)
  }
  const title = { career: 'My Money & Career', business: 'Born to Build a Business?', wellbeing: 'The Real You: Strengths & Weaknesses', compatibility: 'Our Love', love: 'My Love', year: 'Your Next 12 Months' }[kind]
  const focus = focusFrom(chapters)
  const yearMonthPoints = annual?.months.map(month => {
    const [monthYear, monthNumber] = month.referenceDate.split('-').map(Number)
    return monthlyPoint(first, monthYear, monthNumber)
  }) ?? []
  const reportFocus = ({ career: 'career and money', business: 'business choices', compatibility: 'relationship', love: 'relationship', year: 'twelve-month forecast', wellbeing: 'strengths and everyday balance' } as const)[kind]
  return finishReading({ focus, kind, title, headline: chapters[0].lead, referenceYear: year,
    ...(plan.periodStart ? { periodStart: plan.periodStart } : {}), ...(plan.periodTimezone ? { periodTimezone: plan.periodTimezone } : {}),
    subjects: second ? [subject(first, 'Person A'), subject(second, 'Person B')] : [subject(first)],
    summary: kind === 'year' ? [{ label: 'The twelve-month window', text: annual?.months.length ? `${annual.months[0].label} through ${annual.months.at(-1)!.label}` : 'Twelve calendar months' }, { label: 'Monthly money references', text: (annual?.months ?? []).filter((_, i) => yearMonthPoints[i].money.length).map(item => item.label).join(', ') || 'None of the twelve months contains a direct money relationship.' }, { label: 'Monthly clash references', text: (annual?.months ?? []).filter((_, i) => yearMonthPoints[i].clash.length).map(item => item.label).join(', ') || 'None of the twelve months clashes with an available birth pillar.' }] : kind === 'compatibility' ? [{ label: 'The connection', text: chapters[0].lead }, { label: 'Two directions', text: chapters[1].lead }, { label: 'Daily routine', text: pairObservation(first.pillars[2].pillar.ganzi, second!.pillars[2].pillar.ganzi, 'Birth-month comparison').text }] : chapters.slice(0, 3).map(item => ({ label: item.title, text: item.lead })),
    chapters, months: annual ? withPurchaseTiming(annual.months, plan).map((chapter,index) => ({...annual.months[index], ...chapter})) : [], applications: [], extras: extras(kind, first, chapters, year, second), methodNotes: methods(first, second, kind),
  }, zodiacContext(first, reportFocus, second))
}
function chapterText(item: ReportChapter) {
  return deliveredChapter(item).join('\n\n')
}
export function buildTraditionalComplete(result: SajuResult, year: number): CompleteReading {
  return buildTraditionalCompleteFromPlan(buildInterpretationPlan('complete', result, year))
}
export function buildTraditionalCompleteFromPlan(plan: InterpretationPlan, targetedProduct01 = true, rootCauseFix = true): CompleteReading {
  if (plan.kind !== 'complete') throw new Error('A complete interpretation plan is needed')
  const { first: result, referenceYear: year } = plan
  validateYear(year, result)
  const snap = buildFreeReading(result), a = natalAnalysis(result)
  const chapters = distinctChapters(withStructuralEvidence(withPurchaseTiming(buyerOutline('complete', buildSoloChapters('complete', result, year)), plan,targetedProduct01,rootCauseFix), plan)).map((item, index) => ({ ...item, title: `${String(index + 1).padStart(2, '0')} · ${item.title}` }))
  const selected = selectedCycles(result, year)
  const periods = selected.map((cycle, index) => {
    const cycleIndex = result.daewoon.indexOf(cycle), next = result.daewoon[cycleIndex + 1]
    const g = godText(cycle.stemSipsin), inner = godText(cycle.branchSipsin)
    const start = cycle.startDate.toISOString().slice(0, 10), end = next?.startDate.toISOString().slice(0, 10)
    const ps = customerPeriod(plan,index).map(line=>line.en).flatMap(shortParagraphs)
    const evidence = [`Approximate FATE KEY cycle boundary reference: ${start}${end ? `; next approximate reference ${end}` : ''}. Cycle ${cycle.ganzi}: stem ${cycle.stemSipsin}; principal branch relationship ${cycle.branchSipsin}. Other calculation conventions may shift the start.`, ...availablePillars(result).map(({ pillar, index }) => pairObservation(cycle.ganzi, pillar.pillar.ganzi, `Cycle / birth ${POSITION[index]}`).facts)]
    return { period: `Around ${humanMonth(start)}${end ? ' – around ' + humanMonth(end) : ' onward'}`, pillar: cycle.ganzi, headline: cycle.stemSipsin === cycle.branchSipsin ? `${g.name} — repeated emphasis` : `${g.name} with ${inner.name}`, paragraphs: ps, evidence, guidance: { keepClose: [`Use the approximate start period around ${humanMonth(start)} when comparing changes in responsibility.`], watchFor: [g.pressure] }, tryThis: 'Compare work, money and private-life demands separately within this timing layer.', text: plainReadingText([...ps.filter(line => line !== g.pressure), `Practical point: Use the approximate start period around ${humanMonth(start)} when comparing changes in responsibility.`, 'Main caution: ' + g.pressure].join('\n\n')) }
  })
  const actionPlan = withPurchaseTiming([section('next-moves', 'Ten-Year Timeline by Year', yearFlow(result, year, 'work'), timelineFacts(result, year), 'Annual themes are not guaranteed events or deadlines for major life changes.', 'Compare a real change with its annual and longer-cycle evidence.', 'timeline')], plan,targetedProduct01,rootCauseFix)[0]
  const summary = reportOverview(chapters,targetedProduct01)
  const connections = [
    { id: 'work-fit', chapterId: 'career', title: 'Personal Style and Career', basis: `${STEMS[a.day.pillar.stem].name} / ${godText(a.month.stemSipsin).name}`, text: `The personal starting point is ${PERSONAL_PROFILES[a.day.pillar.stem].focus}; the public work relationship is ${godText(a.month.stemSipsin).name}. ${godText(a.month.stemSipsin).work}`, question: 'Does the role allow this contribution with enough authority and resources?', evidence: chartFacts(result) },
    { id: 'close-conversations', chapterId: 'love', title: 'Personal Needs and Close Relationships', basis: `Day stem ${a.day.pillar.stem}; day branch ${a.day.pillar.branch}`, text: `The day-stem need is ${PERSONAL_PROFILES[a.day.pillar.stem].need}; the day-branch theme is ${RELATIONSHIP_PROFILES[a.day.pillar.branch].need}. These are separate layers of the same chart.`, question: 'Does the actual relationship make room for both needs?', evidence: chartFacts(result, [1]) },
  ]
  const focus = focusFrom(chapters), extra = extras('complete', result, chapters, year), notes = methods(result, undefined, 'complete')
  const fullText = plainReadingText([`THE FATE KEY · My Life`, `Report edition ${REPORT_EDITION} · Reference year ${year}`, snap.birthSummary, snap.pillarSummary.join(' · '), zodiacContext(result, 'life and personal patterns'), reportOverviewText(chapters,targetedProduct01), ...chapters.map(chapterText), 'Ten-Year Cycles in Detail', ...periods.map(item => `${item.period} · ${item.pillar}\n\n${item.text}`), chapterText(actionPlan), reportExtrasText(extra, true), calculationAppendix([...connections.map(item=>({title:item.title,evidence:[item.basis,item.text,item.question,...item.evidence]})), { title: 'Reading focus', evidence: focus.evidence }, { title: 'Symbol guide evidence', evidence: extra.evidence }, ...chapters.map(item => ({ title: item.title, evidence: item.evidence })), ...periods.map(item => ({ title: item.period, evidence: item.evidence })), { title: actionPlan.title, evidence: actionPlan.evidence }]), 'Chart terms in plain English', ...chartGlossaryFor([...chapters.flatMap(item => item.evidence), ...actionPlan.evidence, '大運']).map(item => `${item.term}: ${item.meaning}`), 'How this reading is prepared', ...notes].join('\n\n'))
  return { focus, calculation: explainCalculation(result.input), title: 'My Life', birthSummary: snap.birthSummary, pillarSummary: snap.pillarSummary, dayMaster: snap.dayMaster, headline: chapters[0].lead, summary, connections, referenceYear: year, chapters, periods, actionPlan, applications: [], extras: extra, elements: snap.elements, visibleMarkers: snap.visibleMarkers, methodNotes: notes, fullText, wordCount: fullText.split(/\s+/).length }
}
