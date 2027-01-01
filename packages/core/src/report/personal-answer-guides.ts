import type { InterpretationPlan } from './interpretation-plan.ts'
import { PERSONAL_PROFILES, RELATIONSHIP_PROFILES, WORK_PROFILES } from './reading-profiles.ts'
import { WORKING_LANGUAGE } from './purchase-language.ts'
import { humanMonth } from './period-voice.ts'
import { plainReadingText } from './reading-text.ts'
import { STEMS } from './reading.ts'
import { workTask } from './personalised-choices.ts'
import { BUYER_ANSWERS } from './buyer-answers.ts'
import { purchaseYears } from './purchase-timing.ts'

/** Customer copy only. Use already selected chart roles. Never infer dates from prose,
 * invent a biography, or include a raw chart or birth details in these fields. */
export interface QuestionGuide {
  lead?: string
  details?: string[]
  example?: string
}
export type QuestionGuides = Partial<Record<string, QuestionGuide>>

const list = (values: string[]) => new Intl.ListFormat('en', { type: 'conjunction' }).format(values)
const first = (value: string) => value.split(/(?<=[.!?])\s/u)[0]
const lower = (value: string) => value.charAt(0).toLowerCase() + value.slice(1)
const upper = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

// Each situation illustrates the corresponding work theme, without assuming employment.
const workSituation: Record<string, [offer: string, test: string, question: string]> = {
  比肩: ['an independent service with a clear handover', 'Offer a fixed piece of work with one handover date. Track how many approvals it actually takes.', 'Which decisions could I make without waiting for approval?'],
  劫財: ['work built around referrals or a joint project', 'Try one referral. Agree who speaks to the buyer and how the fee is shared before work begins.', 'Who gets credit for the result if we deliver it together?'],
  食神: ['a repeatable service or a practical class', 'Run the same small order twice. Check whether the second delivery takes the same effort as the first.', 'How much uninterrupted time would I have to do the work well?'],
  傷官: ['a service that fixes a recurring problem', 'Try a change to one slow step and show a buyer what it saves in waiting time.', 'Can I test a change on one task and compare the results?'],
  正財: ['ongoing accounts or a scheduled service', 'Price one month of repeat work. Count the check-ins and small changes as well as the main delivery.', 'Which regular duties are included in the agreed pay?'],
  偏財: ['finding buyers for a clearly priced offer', 'Approach one group of buyers with one offer. Count confirmed orders separately from enquiries.', 'How much time is set aside for follow-up after a sale?'],
  正官: ['a service with clear standards and accountability', 'Give a buyer a checklist for accepting one job. Check whether a second person could verify the result.', 'What authority comes with the responsibilities I would take on?'],
  偏官: ['solving urgent problems within clear limits', 'Try a single urgent job. Decide when the service ends and who handles a second call.', 'If two deadlines clash, who decides which one takes priority?'],
  正印: ['teaching or guiding someone through a process', 'Teach one procedure. See whether the learner can repeat it without you stepping in.', 'Who can give me feedback while I learn the role?'],
  偏印: ['a specialist service focused on one difficult question', 'Offer one short review with a written recommendation. Agree in advance which questions are outside the fee.', 'How much time can I spend investigating the cause before a decision is due?'],
}

const privateChoice: Record<string, string> = {
  比肩: 'which decisions each of you can make alone',
  劫財: 'what time and money you want to set aside for friends',
  食神: 'how to divide the everyday jobs that make home life easier',
  傷官: 'how to raise a concern without making it sound like a verdict',
  正財: 'which shared costs and promises you can both sustain',
  偏財: 'how to keep time together when new contacts need attention',
  正官: 'which commitments you both understand in the same way',
  偏官: 'how much time each person needs before a decision',
  正印: 'what kind of support feels helpful to each of you',
  偏印: 'when to return to a conversation after taking time to think',
}

type Profile = InterpretationPlan['primary']

function incomeExample(p: Profile) {
  const sources = [...p.visibleMoney, ...p.hiddenMoney]
  const steady = sources.some(item => item.god === '正財')
  const variable = sources.some(item => item.god === '偏財')
  const context = sources.some(item => item.position === 'month')
    ? 'The money theme appears in the part of your chart linked to daily work.'
    : sources.length ? 'The income clues sit outside your usual work role, so a job title alone tells you very little about pay.'
      : 'The work side of your chart gives a clearer starting point than the income signs.'
  const check = steady && variable
    ? 'Compare a fixed salary with a base salary plus commission. What would each pay in a month without a new sale?'
    : steady ? 'Compare a repeat contract with a one-off fee. Include the time you would spend finding the next job.'
    : variable ? 'For a project fee, ask what triggers payment and who pays for an extra round of changes.'
    : 'Take two offers for the same work and compare the hours and costs each leaves unpaid.'
  return `${context} ${check}`
}

function pairTiming(plan: InterpretationPlan) {
  const a = purchaseYears(plan.first, plan.referenceYear, 'love', 5)
  const b = purchaseYears(plan.second!, plan.referenceYear, 'love', 5)
  const change = (row: typeof a[number]) => row.lines.some(line => line.id.endsWith('.change-day'))
  // Match the paired timeline's first three private-life contacts. Explain every named year.
  const rows = a.flatMap((row, i) => {
    if (!b[i] || b[i].date !== row.date) throw new Error('Unpaired relationship comparison')
    const you = change(row), partner = change(b[i])
    if (!you && !partner) return []
    const year = row.date.slice(0, 4)
    const yours = privateChoice[row.god], theirs = privateChoice[b[i].god]
    const topic = you && partner && yours !== theirs
      ? `Discuss ${yours}. Also ask ${theirs}.`
      : `Talk about ${you ? yours : theirs}.`
    return [{ year, person: you && partner ? 'both of you' : you ? 'you' : 'your partner', topic }]
  }).slice(0, 3)
  if (!rows.length) return {
    lead: 'No particular year stands out for a change in your relationship in the available comparison.',
    details: ['If either person takes on a new responsibility, ask which shared plan might need to move and which you want to protect.'],
  }
  const label = rows.length === 1 ? 'The year to revisit shared plans is' : 'The years to revisit shared plans are'
  return {
    lead: `${label} ${list(rows.map(row => row.year))}. The timing comes from comparing each year with the relationship part of each person’s chart. It cannot tell you what will happen between you.`,
    details: [rows.map((row, i) => {
      const revisit = rows.slice(0, i).some(other => other.topic === row.topic)
      const next = revisit ? row.topic.replace('Talk about ', 'Review your earlier agreement about ').replace('Discuss ', 'Revisit ') : row.topic
      return `${row.year} · ${upper(row.person)} — ${next[0].toLowerCase()}${next.slice(1)}`
    }).join('\n')],
  }
}

function businessYears(plan: InterpretationPlan) {
  const years = purchaseYears(plan.first, plan.referenceYear, 'business', 10)
  const changes = years.filter(row => row.lines.some(l => l.id.endsWith('.change-month')))
  const focus = changes.length ? changes : years
  const year = (row: typeof years[number]) => row.date.slice(0, 4)
  const action = (row: typeof years[number]) => first(BUYER_ANSWERS[row.god].grow.en)
  const range = years.length === 1 ? year(years[0]) : `${year(years[0])}–${year(years.at(-1)!)}`
  const unknown = plan.first.input.unknownTime
  const active = unknown ? [] : years.filter(row => row.assessment.cycle)
  const pivots = active.filter((row, i) => !i || row.assessment.cycle!.startDate.getTime() !== active[i - 1].assessment.cycle!.startDate.getTime())
  const lead = unknown
    ? 'Your birth time is unknown, so the ten-year cycle start dates are approximate. Only the annual comparison is used here. Treat it as a planning prompt.'
    : pivots.length > 1
      ? `The longer-term business emphasis changes between the annual checks in ${year(pivots[0])} and ${year(pivots[1])}.`
      : pivots.length
        ? `The longer-term theme to plan around is ${WORKING_LANGUAGE[pivots[0].assessment.cycle!.stemSipsin].name.en}.`
        : `The comparison for ${range} supports an annual review only. It cannot date a new business cycle.`
  const detail = pivots.length > 1
    ? pivots.slice(0, 2).map(row => `${year(row)} · ${upper(WORKING_LANGUAGE[row.assessment.cycle!.stemSipsin].name.en)}. ${first(BUYER_ANSWERS[row.assessment.cycle!.stemSipsin].grow.en)}`).join('\n')
    : `At the ${year(focus[0])} annual check, the shorter-term theme is ${WORKING_LANGUAGE[focus[0].god].name.en}. ${action(focus[0])}`
  return { lead, details: [detail, 'Before taking more orders, compare one busy week with a normal week. Which task would need another pair of hands, and would the order cover that cost?'] }
}

export function questionGuides(plan: InterpretationPlan): QuestionGuides {
  const p = plan.primary, style = PERSONAL_PROFILES[p.dayStem], close = RELATIONSHIP_PROFILES[p.dayBranch]
  const role = WORK_PROFILES[p.monthStemGod], day = WORK_PROFILES[p.monthBranchGod]
  const name = STEMS[p.dayStem].name
  const [offer, test, interview] = workSituation[p.monthStemGod]
  const task = workTask(p)
  if (plan.kind === 'complete') return {
    personality: {
      lead: `${STEMS[p.dayStem].approach} In your chart, the ${name} sign of your birth day describes this instinct. You may notice it most when ${task}.`,
      details: [`${plainReadingText(style.example)}`],
    },
    social: { lead: plainReadingText(style.strength), details: [plainReadingText(style.pressure), plainReadingText(style.balance)] },
    patterns: { details: [`When you are busy ${task}, which part of your personal life gets pushed back first? Reserve time for it before agreeing to another deadline.`] },
    money: { example: incomeExample(p) },
    love: {
      lead: `In a close relationship, what may matter most to you is ${close.need}. Look for ${lower(close.keepClose[0])}`,
      details: [`One habit that can get in the way is ${close.friction}. One way to bring this up is to say, “${close.words}”`],
    },
    career: { example: `A useful interview question is “${interview}”` },
    'q-turning-points': { example: 'For a practical check, write down what you would gain by making a change and which commitment it could displace. Wait for a real choice before acting on the timing.' },
  }
  if (plan.kind === 'wellbeing') return {
    'everyday-pace': {
      lead: `${STEMS[p.dayStem].approach} The ${name} sign for your birth day points to ${style.focus}.`,
      details: [`One way to see if this feels like you is to recall a day when you could set your own pace. Did you make room for ${style.need}?`],
    },
    'visible-elements': { example: `Others may notice you ${role.contribution}. Someone close to you may notice a different side. ${close.headline}.` },
    'workload-rhythm': { example: `In your everyday work pattern, one source of strain can be ${day.friction}. ${day.next}` },
    'q-pressure': { lead: plainReadingText(style.pressure), details: [`When that happens, try a different response. ${plainReadingText(style.balance)}`] },
    'support-and-space': { lead: `You may feel best supported when there is room for ${close.need}.`, details: [`Try putting it into words. “${close.words}”`] },
    'balance-week': { lead: `Your strength in ${style.focus} can go too far. Watch for ${lower(style.watchFor[0])}`, example: style.practice },
  }
  if (plan.kind === 'compatibility' && plan.partner) {
    const other = RELATIONSHIP_PROFILES[plan.partner.dayBranch]
    return {
      'two-styles': { example: close.need === other.need
        ? `You might both welcome the same invitation. “${close.words}” Check whether you also agree on what happens next.`
        : `After a long day, ask each other, “What would make tonight easier?” Try the other person’s suggestion once, then ask how it felt.` },
      'two-directions': { example: 'Think of a moment when you felt drawn to each other. Each of you can name the gesture that mattered. Did you notice the same thing?' },
      'q-conflict': { example: `To give the conversation a different start, ask, “Would it help if I listened first, or do you want to work out a next step together?”` },
      'q-love-language': { example: `A gesture may be easier for your partner to recognise when it leaves room for ${other.need}. Ask which recent gesture made them feel cared for.` },
      'chart-patterns': { example: 'Try planning a meal together. Decide who will shop and who will cook, then ask whether the time together felt good to both of you.' },
      'support-each-other': pairTiming(plan),
      'shared-week': { example: `Try one agreement for the next time plans change. You can start by asking, “What can I take off your plate?” Give your partner room to suggest something different.` },
    }
  }
  if (plan.kind === 'business') {
    const parallel = p.monthStemGod === p.monthBranchGod
    // Ground the opening in the month roles, which stay available without a verified birth hour.
    const fit = parallel
      ? `Your chart repeats the same work theme in both your public role and daily routine. If you spend your day ${task}, who will handle orders and follow-up?`
      : `Your chart pairs a public role in ${task} with a day-to-day strength in ${day.contribution}. Would running the business yourself leave time for both?`
    const capacity = plan.first.input.unknownTime
      ? 'Without a birth time, the reading cannot narrow down how much work you can take on. Try one small paid job and record all the hours it takes.'
      : p.resolution.circuits.some(item => item.code === 'output-to-money')
        ? 'Your chart links what you produce with potential buyers. Test that link with a paid order and check what remains after delivery costs.'
        : 'Before taking on larger costs, check whether one person would pay for a specific result at a price that covers your time.'
    return {
      'founder-style': { lead: BUYER_ANSWERS[p.monthStemGod].founder.en, details: [fit, capacity] },
      'offer-test': {
        lead: `A business model worth testing is ${offer}.`,
        details: [parallel ? `The same emphasis on ${WORKING_LANGUAGE[p.monthStemGod].name.en} appears in both your public role and daily routine. Start with a single offer that puts that skill to work.`
          : `Your chart pairs ${WORKING_LANGUAGE[p.monthStemGod].name.en} with ${WORKING_LANGUAGE[p.monthBranchGod].name.en} in daily delivery. Allow time for both parts of the job.`, test],
      },
      'team-decisions': { example: 'Before sharing ownership, run a short job together. Agree who can change the price and who handles a complaint if the work has to be redone.' },
      'delivery-capacity': { example: 'List the date each supplier must be paid and the date the customer owes you. Can the job cover that gap if the payment arrives late?' },
      'business-chapters': businessYears(plan),
      'business-plan': { example: `One operational risk in your day-to-day pattern is ${day.friction}. ${role.next}` },
    }
  }
  if (plan.kind === 'year') {
    const annual = plan.annual[0]
    const money = plan.months.filter(row => [row.god, row.innerGod].some(g => g === '正財' || g === '偏財'))
    const main = WORKING_LANGUAGE[annual.god], other = WORKING_LANGUAGE[annual.innerGod]
    const annualWork = WORK_PROFILES[annual.god]
    return {
      'annual-theme': { example: `Use that comparison to decide where to put your time. If you find yourself ${task}, ask which existing commitment needs protecting first.` },
      'q-year-focus': { details: [`Your usual work pattern centres on ${WORKING_LANGUAGE[p.monthStemGod].name.en}. Here is one way to test this year's priority. ${annualWork.scene}`] },
      'annual-money': {
        lead: main.money.en,
        details: [money.length
          ? `${list(money.map(row => humanMonth(row.date)))} ${money.length === 1 ? 'has' : 'have'} a direct money theme in your monthly comparisons. Use ${money.length === 1 ? 'that month' : 'those months'} to review payment terms and costs. The dates do not predict a profit.`
          : 'None of the twelve monthly comparisons points directly to income. Check the actual fee and payment dates before counting on a new source of money.',
        annual.god === annual.innerGod ? incomeExample(p) : `${first(other.money.en)} ${incomeExample(p)}`],
      },
      'annual-work': { lead: BUYER_ANSWERS[annual.god].career.en, details: [
        annual.god === annual.innerGod ? `Both parts of the year reading emphasise ${main.name.en}.`
          : `The other theme in this year’s comparison is ${other.name.en}. ${first(other.work.en)}`,
        `When weighing a new role, ask, “${workSituation[annual.god][2]}”`,
      ] },
      'annual-connections': { lead: main.love.en, details: [
        `The relationship side of your birth chart points to ${close.need}. ${annual.god !== annual.innerGod ? first(other.love.en) : ''}`.trim(),
        `Whether you are dating or already together, talk about ${privateChoice[annual.god]}.`,
      ] },
    }
  }
  return {}
}

export function collectionOpportunity(p: Profile) {
  const [offer, test] = workSituation[p.monthStemGod]
  return `One opportunity worth exploring is ${offer}. Your chart combines that public role with a day-to-day strength in ${WORK_PROFILES[p.monthBranchGod].contribution}. ${test}`
}
