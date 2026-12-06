import { splitDeliveredReading, CALCULATION_NOTES } from './report-delivery.ts'
import { bundleNarrative } from './purchase-narrative.ts'

import { bundleInterpretationPlans } from './interpretation-plan.ts'
import { buildTraditionalCompleteFromPlan, buildTraditionalCategory, buildTraditionalCategoryFromPlan } from './traditional-reading.ts'
import type { ReportChapter } from './complete-reading.ts'
import type { SajuResult } from '../types.ts'

import type { FocusCategory } from './category-catalog.ts'
import { buildCompatibilityReading } from './compatibility-reading.ts'
import { buildCareerReading, buildBusinessReading } from './work-focus-readings.ts'
import { buildYearAheadReading } from './year-ahead-reading.ts'
import { buildBalanceReading } from './balance-reading.ts'
import { plainReadingText } from './reading-text.ts'
import { PERSONAL_PROFILES, RELATIONSHIP_PROFILES } from './reading-profiles.ts'
import { temperamentDetail } from './report-extras.ts'
import { PERIOD_VOICE } from './period-voice.ts'
import { workBoundary, workTask } from './personalised-choices.ts'
import { WORKING_LANGUAGE as LANGUAGE } from './purchase-language.ts'
import { DESTINY_COLLECTION_QUESTIONS } from './product-questions.ts'
import { zodiacContext } from './zodiac-context.ts'

export { DESTINY_COLLECTION_QUESTIONS } from './product-questions.ts'

export { buildCompatibilityReading, buildCareerReading, buildBusinessReading, buildYearAheadReading, buildBalanceReading }
export function buildCategoryReading(kind: FocusCategory, first: SajuResult, options: { second?: SajuResult; year?: number; periodStart?: string; periodTimezone?: string } = {}) {
  const year = options.year ?? new Date().getFullYear()
  switch (kind) {
    case 'compatibility':
      if (!options.second) throw new Error('Two birth charts are needed for compatibility')
      return buildCompatibilityReading(first, options.second, year)
    case 'year': return buildYearAheadReading(first, options.year ?? new Date().getFullYear() + 1, options.periodStart, options.periodTimezone)
    case 'career': return buildCareerReading(first, year)
    case 'love': return buildTraditionalCategory(kind, first, year)
    case 'business': return buildBusinessReading(first, year)
    case 'wellbeing': return buildBalanceReading(first, year)
  }
}
export function buildBundleReading(first: SajuResult, second: SajuResult, annualYear = new Date().getFullYear() + 1, referenceYear = new Date().getFullYear(), periodStart?: string, periodTimezone?: string) {
  return buildBundleFromPlans(bundleInterpretationPlans(first, second, annualYear, referenceYear, periodStart, periodTimezone))
}
export function buildBundleFromPlans(plans: ReturnType<typeof bundleInterpretationPlans>) {
  // Product 07 preserves the included Product 01 edition; targeted root-cause
  // narrative changes are applied only to standalone Product 01 reports.
  const complete = buildTraditionalCompleteFromPlan(plans.complete, true, false)
  const compatibility = buildTraditionalCategoryFromPlan(plans.compatibility)
  const annual = buildTraditionalCategoryFromPlan(plans.annual)
  const career = buildTraditionalCategoryFromPlan(plans.career)
  const love = buildTraditionalCategoryFromPlan(plans.love)
  // The life report owns the shared glossary, method and symbolic keepsake appendix.
  // The relationship and annual sections retain their own calculated evidence.
  for (const report of [compatibility, annual, career, love]) {
    report.sharedAppendixInLifeReport = true
    const parts = splitDeliveredReading(report.fullText)
    report.fullText = parts.body.split('\n\nYour Everyday Compass')[0] + '\n\n' + CALCULATION_NOTES + '\n\n' + parts.appendix.split('\n\nChart terms in plain English')[0]
    report.wordCount = report.fullText.split(/\s+/).length
  }
  const overviewTitle = 'How Do Your Life, Love, Work and Year Connect?'
  const overviewParagraphs = bundleNarrative(plans).map(line=>line.en)
  const synthesis = plainReadingText(overviewParagraphs.join('\n\n'))
  const overview = { title: overviewTitle, fullText: [overviewTitle, synthesis].join('\n\n'), paragraphs: overviewParagraphs }
  const chapter = (report: { chapters: ReportChapter[] }, id: string) => {
    const found = report.chapters.find(item => item.id === id)
    if (!found) throw new Error(`Missing collection answer source: ${id}`)
    return found
  }
  const answer = (number: number, question: string, source: ReportChapter, timing?: string, collectionLead?: string) => {
    return [
      `${String(number).padStart(2, '0')} · ${question}`,
      `Question: ${question}`,
      `Your Answer: ${plainReadingText(collectionLead ?? source.lead)}`,
      ...(timing ? [`Important Timing: ${plainReadingText(timing)}`] : []),
    ].join('\n\n')
  }
  const life = chapter(complete, 'personality')
  const social = chapter(complete, 'social')
  const strengthsOverview = {
    ...life,
    title: 'Your Strengths and Blind Spots',
    lead: social.lead,
    paragraphs: [social.paragraphs[0] ?? social.tryThis, life.paragraphs[0] ?? life.tryThis],
    tryThis: social.tryThis,
  }
  const careerFit = chapter(career, 'two-work-layers')
  const moneyFit = chapter(career, 'money-commitments')
  const challenge = chapter(complete, 'life-challenges')
  const yearTheme = chapter(annual, 'annual-theme')
  const longTerm = chapter(complete, 'patterns')
  const lifeTimeline = complete.periods.length
    ? complete.periods.map(period => `${period.period} · ${period.pillar}: ${period.paragraphs.join(' ')}`)
    : ['No ten-year cycle falls within the available calculated range.']
  const coreProfile = PERSONAL_PROFILES[plans.complete.primary.dayStem]
  const privateNeed = RELATIONSHIP_PROFILES[plans.complete.primary.dayBranch].need
  const workTheme = LANGUAGE[plans.complete.primary.monthStemGod].name.en
  const workTaskText = workTask(plans.complete.primary)
  const challengeAnswer = `A major challenge is balancing ${workTaskText} with your need for ${privateNeed}. When work takes more time or attention, the personal need can be pushed aside; noticing that trade-off gives you room to choose differently.`
  const primaryMoney = plans.complete.primary
  const hasSteadyIncome = (items: { god: string }[]) => items.some(item => item.god === '正財')
  const hasVariableIncome = (items: { god: string }[]) => items.some(item => item.god === '偏財')
  const visibleSteady = hasSteadyIncome(primaryMoney.visibleMoney), visibleVariable = hasVariableIncome(primaryMoney.visibleMoney)
  const hiddenSteady = hasSteadyIncome(primaryMoney.hiddenMoney), hiddenVariable = hasVariableIncome(primaryMoney.hiddenMoney)
  const incomeSummary = visibleSteady && visibleVariable
    ? 'your chart points to both repeat income and new deals, so cash planning needs to account for both'
    : visibleSteady ? 'repeat income is the clearer route in your chart'
      : visibleVariable ? 'new customers or project fees are the clearer route in your chart'
        : hiddenSteady && hiddenVariable ? 'your chart gives small clues toward both repeat and project income, without showing an amount'
          : hiddenSteady ? 'your chart gives a small clue toward repeat income, but no amount'
            : hiddenVariable ? 'your chart gives a small clue toward project income, but no amount'
              : 'the chart gives clearer work-fit clues than direct income clues'
  const integratedCollectionAnswer = `Your personal style centres on ${coreProfile.focus}, which you can bring to work that draws on ${workTheme}. For money, ${incomeSummary}. In close relationships, ${privateNeed} matters alongside the time and attention your work needs.`
  const threeInsights = `Three themes stand out: your personal style centres on ${coreProfile.focus}, your work around ${workTheme}, and your close relationships around ${privateNeed}.`
  const repeatingPatternText = plainReadingText(coreProfile.watchFor.at(-1) ?? coreProfile.watchFor[0])
  const repeatingPattern = `A pattern that may repeat is ${repeatingPatternText.charAt(0).toLowerCase()}${repeatingPatternText.slice(1)} Your birth day connects that habit with ${coreProfile.focus}. ${coreProfile.practice}`
  const finalMessage = `Use your instinct for ${coreProfile.focus} to build trust, and make room for ${coreProfile.need} when deciding what you can commit to.`
  const workChanges = plans.complete.annual.filter(period => period.clashes.includes('month'))
  const privateChanges = plans.complete.annual.filter(period => period.clashes.includes('day'))
  const yearText = (periods: typeof plans.complete.annual) => {
    const years = [...new Set(periods.map(period => period.date.slice(0, 4)))].sort()
    return years.length > 1 ? `${years.slice(0, -1).join(', ')} and ${years.at(-1)}` : years[0]
  }
  const bothChanges = workChanges.filter(work => privateChanges.some(home => home.date === work.date))
  const workOnly = workChanges.filter(work => !privateChanges.some(home => home.date === work.date))
  const privateOnly = privateChanges.filter(home => !workChanges.some(work => work.date === home.date))
  const flaggedYears = [...new Set([...workChanges, ...privateChanges].map(period => period.date.slice(0, 4)))].sort()
  const flaggedPeriods = [...new Map([...workChanges, ...privateChanges].map(period => [period.date, period])).values()]
    .sort((left, right) => left.date.localeCompare(right.date))
  const affectedArea = (period: typeof flaggedPeriods[number]) => {
    const workFlag = workChanges.some(item => item.date === period.date)
    const privateFlag = privateChanges.some(item => item.date === period.date)
    return workFlag && privateFlag
      ? 'your work role and private commitments'
      : workFlag ? 'your work role' : 'your private commitments'
  }
  const timingReasons = flaggedPeriods.map(period => {
    return `In ${period.date.slice(0, 4)}, the comparison pairs the annual theme of ${LANGUAGE[period.god].name.en} with pressure around ${affectedArea(period)}.`
  })
  const timingDetails = [
    ...(bothChanges.length ? [`Check how ${workTaskText} fits alongside ${privateNeed}.`] : []),
    ...(workOnly.length ? [`Check whether duties or hours around ${workTaskText} still fit your workload.`] : []),
    ...(privateOnly.length ? [`Check whether your changing responsibilities leave room for ${privateNeed}.`] : []),
  ]
  const singlePeriod = flaggedPeriods.length === 1 ? flaggedPeriods[0] : undefined
  const firstAction = bothChanges.length
    ? `check which work duties you can share so you have time for ${privateNeed}`
    : workOnly.length
      ? `check how much time you can give to ${workTaskText} before you agree to more work`
      : `set aside time for ${privateNeed} before agreeing to another commitment`
  const timingLead = singlePeriod
    ? `In ${singlePeriod.date.slice(0, 4)}, ${firstAction}. Your chart links the annual theme of ${LANGUAGE[singlePeriod.god].name.en} to pressure around ${affectedArea(singlePeriod)}.`
    : `The clearest years to review are ${yearText([...workChanges, ...privateChanges])}. ${timingReasons.join(' ')} ${timingDetails.join(' ')}`
  const timingAnswer = flaggedYears.length
    ? `${timingLead} These are chart-based review points, not predicted events or exact dates.`
    : plans.complete.annual.length
      ? `Your chart does not single out a turning-point year in the period checked. None of the annual signs clashes with the part of your chart tied to work or the part tied to close relationships. Your birth month points to ${workTheme}, so use a new request at work as your cue to reassess. ${workBoundary(plans.complete.primary).en}`
      : 'There are no annual comparisons available to identify a turning-point year.'
  const nextYears = plans.annual.annual.slice(0, 3)
  const priorities = nextYears.map((period, index) => {
    const year = period.date.slice(0, 4)
    const action = period.god === '偏印'
      ? 'Pick one hard question and decide what you need to know before you act.'
      : period.god === '正官'
        ? 'Before taking on more work, ask what you can decide and what the role pays.'
        : PERIOD_VOICE[period.god].action.en
    const step = `In ${year}, ${action[0].toLowerCase()}${action.slice(1)}`
    if (index > 0) return `In ${year}, the theme is ${LANGUAGE[period.god].name.en}. ${action}`
    return `${step} Your chart links ${year} to ${LANGUAGE[period.god].name.en}. Your birth month suggests where to try this: ${workTaskText}.`
  })
  const threeYearPriority = priorities.length
    ? priorities.join(' ') + (priorities.length < 3 ? ' The chart comparison ends there.' : '')
    : 'No annual chart comparison is available in the supported range, so this report cannot set a three-year priority.'
  const collectionQuestions = [
    answer(1, DESTINY_COLLECTION_QUESTIONS[0], life, undefined, threeInsights),
    answer(2, DESTINY_COLLECTION_QUESTIONS[1], careerFit, undefined, `Your clearest opportunity is work that involves ${workTaskText}. Your birth month points to ${workTheme}. Try one assignment where someone can tell you whether the result helped them.`),
    answer(3, DESTINY_COLLECTION_QUESTIONS[2], challenge, undefined, challengeAnswer),
    answer(4, DESTINY_COLLECTION_QUESTIONS[3], moneyFit, undefined, integratedCollectionAnswer),
    answer(5, DESTINY_COLLECTION_QUESTIONS[4], life, undefined, repeatingPattern),
    answer(6, DESTINY_COLLECTION_QUESTIONS[5], longTerm, undefined, timingAnswer),
    answer(7, DESTINY_COLLECTION_QUESTIONS[6], yearTheme, undefined, threeYearPriority),
    answer(8, DESTINY_COLLECTION_QUESTIONS[7], strengthsOverview, undefined, `${temperamentDetail(plans.complete.primary.dayStem).gift} Your birth day points to ${coreProfile.focus}. ${temperamentDetail(plans.complete.primary.dayStem).habit}`),
    answer(9, DESTINY_COLLECTION_QUESTIONS[8], life, undefined, `Two conditions matter most for you: work that draws on ${workTheme} and a private life with room for ${privateNeed}. Your birth month points to the work, and your birth day to the personal need. Before taking on a longer shift, decide which commitment at home you would have to move.`),
    [
      `10 · ${DESTINY_COLLECTION_QUESTIONS[9]}`,
      `Question: ${DESTINY_COLLECTION_QUESTIONS[9]}`,
      `Your Answer: ${plainReadingText(finalMessage)}`,
    ].join('\n\n'),
  ]
  const includedReports = [complete, compatibility, career, annual, love]
  const deliveredReports = includedReports.map(report => splitDeliveredReading(report.fullText))
  const deliveredBodies = deliveredReports.map(report => report.body.split('\n\n').filter(block => !block.includes('From the chart:') && !block.startsWith('Your Western Zodiac')).join('\n\n'))
  const fullText = [
    'THE FATE KEY · Your Destiny Collection',
    overview.fullText,
    'Birth details', complete.birthSummary, ...complete.pillarSummary,
    "Your partner's birth details", compatibility.subjects[1].birthSummary,
    zodiacContext(plans.complete.first, 'your complete collection', plans.compatibility.second),
    'Your Ten Questions', ...collectionQuestions,
    'Your Included Reports',
    ...deliveredBodies,
    CALCULATION_NOTES,
    'Chart evidence for these answers',
    ...deliveredReports.map(report => report.appendix),
    'Longer-term timing reference', ...lifeTimeline,
    'How this reading is prepared', ...complete.methodNotes,
  ].join('\n\n')
  const summary = [{ label: 'Your Life, Your Destiny', text: complete.summary[0].text }, { label: 'Your Next 12 Months', text: annual.summary[0].text }, { label: 'Are We Meant to Be?', text: compatibility.summary[0].text }, { label: 'Success, Money & Your Future', text: career.summary[0].text }, { label: 'Relationship Needs', text: love.summary[0].text }]
  return { title: 'Your Destiny Collection', complete, compatibility, annual, career, love, overview, summary, synthesis, fullText, wordCount: fullText.split(/\s+/).length }
}
