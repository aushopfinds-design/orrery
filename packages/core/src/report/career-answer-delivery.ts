import type { ReportChapter } from './complete-reading.ts'

export type CareerYearEvidence = { year: number; direction: string; workTension: boolean; stemGod: string }

const YEAR_THEME: Readonly<Record<string, readonly [theme: string, example: string]>> = {
  Independence: ['independent work', 'a role where you choose the method'],
  'Shared resources': ['shared responsibilities', 'a team project with clear ownership'],
  'Steady output': ['dependable delivery', 'work that rewards consistent results'],
  Expression: ['improving methods', 'a project where you can fix a process'],
  'Regular income': ['predictable pay', 'a role with clearly paid hours'],
  'Commercial openings': ['new customers or deals', 'a project with clear fees and a buyer'],
  'Formal responsibility': ['defined responsibility', 'a role with clear decisions and duties'],
  'Decisive pressure': ['demanding assignments', 'a deadline with enough authority to act'],
  'Learning and support': ['training and support', 'a role with time to learn and someone to ask'],
  'Specialist insight': ['specialist problem-solving', 'work that gives you time to investigate a problem'],
}

const supportDirection = 'Potential support / outlet under the stated rule'
const theme = (year: CareerYearEvidence) => YEAR_THEME[year.stemGod]?.[0] ?? 'a change in work demands'

export function deliverCareerAnswer(questionId: string, chapter: ReportChapter, annualEvidence: CareerYearEvidence[]) {
  const clean = (line: string) => line.replace(/^(?:Direct answer|What this means for you|Bottom line):\s*/i, '')
  const supportingLines = chapter.paragraphs.map(clean).filter(line => !/^(?:Reading basis|About this reading):/i.test(line))
  const answer = (conclusion: string, basis?: string, example?: string) => [
    `Your Answer: ${clean(conclusion)}`,
    ...(basis && basis !== clean(conclusion) ? [`What This Means for You: ${basis}`] : []),
    ...(example ? [`Practical Check: ${example}`] : []),
  ]
  const years = annualEvidence.filter(item => item.year >= 1900)
    .sort((a, b) => a.year - b.year)
  const range = years.length ? `${years[0].year}–${years.at(-1)!.year}` : 'the coming years'
  if (questionId === 'feedback-and-boundaries') {
    const supportive = years.filter(item => item.direction === supportDirection && !item.workTension)
    const first = supportive[0]
    if (!first) {
      const mixed = years.find(item => item.direction === supportDirection && item.workTension)
      const anchor = mixed ?? years[0]
      return answer(
        `No single year in ${range} gives a clear enough signal to time a pay rise or a job move.`,
        mixed ? `In ${mixed.year}, the theme of ${theme(mixed)} comes with competing demands at work. Check what would come off your workload if you took on more.`
          : anchor ? `The annual checks do not show a clear advantage for one year. For instance, ${anchor.year} highlights ${theme(anchor)}, which describes the work involved but says little about the pay.`
            : 'There are no usable annual comparisons for this answer.',
        anchor ? `If you are considering ${YEAR_THEME[anchor.stemGod]?.[1] ?? 'a new role'}, compare the pay per hour after allowing for extra time, travel and unpaid preparation.`
          : 'Compare the agreed pay, hours and support before taking an offer.',
      )
    }
    return answer(
      `${first.year} is the first year worth reviewing for ${theme(first)}. The reading gives no date for a raise or job change.`,
      `The work theme in ${first.year} has support without a competing demand in your usual work role.${supportive.length > 1 ? ` The same check also holds in ${new Intl.ListFormat('en').format(supportive.slice(1).map(item => String(item.year)))}.` : ''}`,
      `If an offer comes up, look for ${YEAR_THEME[first.stemGod]?.[1] ?? 'clear duties and dependable support'}.`,
    )
  }
  if (questionId === 'work-chapters') {
    const first = years[0], midpoint = years[Math.floor(years.length / 2)], last = years.at(-1)
    const anchors = [...new Map([first, midpoint, last].filter((item): item is CareerYearEvidence => Boolean(item)).map(item => [item.year, item])).values()]
    const ending = last ? theme(last) : ''
    const opening = first ? theme(first) : ''
    const conclusion = !first
      ? 'There is too little annual information to draw a ten-year work or money pattern.'
      : opening === ending
        ? `${opening[0].toUpperCase() + opening.slice(1)} is a theme at both ends of ${range}. The comparisons do not establish an income trend.`
        : `Over ${range}, the work emphasis moves from ${opening} towards ${ending}. The comparisons do not establish an income trend.`
    const pressure = years.filter(item => item.workTension).map(item => item.year)
    return answer(conclusion,
      anchors.length ? anchors.map(item => `In ${item.year}, look at ${YEAR_THEME[item.stemGod]?.[1] ?? theme(item)}.`).join(' ') : undefined,
      pressure.length ? `Give the workload a closer look in ${new Intl.ListFormat('en').format(pressure.map(String))}. Ask how any extra hours or responsibilities would be paid.`
        : 'For each change of role, compare the new duties with your actual take-home pay and hours.',
    )
  }
  if (questionId === 'two-work-layers') {
    const basis = supportingLines.find(line => /^(?:The same pattern shows up|Your main responsibilities point to)/i.test(line))
    const example = supportingLines.find(line => /^Look for a role that regularly involves/i.test(line))
    return answer(chapter.lead, basis, example ?? 'Ask the manager to describe a normal shift and the task you would spend the most time on.')
  }
  if (questionId === 'working-style') {
    const lead = clean(chapter.lead)
    if (/^The main pressure to check is whether training or support/i.test(lead)) {
      const [conclusion, basis, example] = lead.match(/[^.!?]+[.!?]+(?:\s|$)/g)?.map(line => line.trim()) ?? [lead]
      return answer(conclusion, basis, example)
    }
    return answer(lead.replace('why your finances have been slow in real life', 'whether that is affecting your progress'),
      undefined, 'Take one recent job. Count the hours you worked after the agreed finish and the costs you covered yourself. Which of those were included in the fee?')
  }
  return answer(chapter.lead, supportingLines[0], chapter.tryThis)
}
