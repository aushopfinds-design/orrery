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
      if (!years.length) {
        return answer(
          'There are too few annual chart details to name a year for better work or pay.',
          undefined,
          'Compare the pay and weekly hours of any offer with what you have now.',
        )
      }
      const hasSupport = years.some(item => item.direction === supportDirection)
      const start = years[0]
      const example = YEAR_THEME[start.stemGod]?.[1]
      return answer(
        `Your chart does not single out a year in ${range} for better work or pay.`,
        hasSupport
          ? 'Each year with a sign of support also brings pressure in the part of your chart linked to work.'
          : 'Across these years, the chart comparison finds no clear sign of support for a step up at work.',
        example
          ? `The work theme for ${start.year} suggests what to look for in an offer: ${example}. Compare the pay and weekly hours with what you have now.`
          : 'Compare the pay and weekly hours of any offer with what you have now.',
      )
    }
    return answer(
      `${first.year} is the first year worth reviewing for ${theme(first)}. The reading gives no date for a raise or job change.`,
      `The annual comparison shows possible work support in ${supportive.map(item => item.year).join(', ')}.`,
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
      anchors.length ? anchors.map(item => `${item.year} points to ${theme(item)}`).join('; ') + '.' : undefined,
      pressure.length ? `Check the workload and terms particularly carefully if your role changes in ${pressure.join(', ')}.` : undefined,
    )
  }
  if (questionId === 'two-work-layers') {
    const basis = supportingLines.find(line => /^(?:The same pattern shows up|Your main responsibilities point to)/i.test(line))
    const example = supportingLines.find(line => /^Look for a role that regularly involves/i.test(line))
    return [...answer(chapter.lead, basis, example), 'Bottom Line: Compare the actual tasks and working conditions in a role before judging it by its title.']
  }
  if (questionId === 'working-style') {
    const lead = clean(chapter.lead)
    if (/^The main pressure to check is whether training or support/i.test(lead)) {
      const [conclusion, basis, example] = lead.match(/[^.!?]+[.!?]+(?:\s|$)/g)?.map(line => line.trim()) ?? [lead]
      return answer(conclusion, basis, example)
    }
    return answer(lead, undefined, 'Compare one recent month of hours worked, payments received and extra costs. Check where time or money went before treating the chart theme as the cause.')
  }
  return answer(chapter.lead, supportingLines[0], chapter.tryThis)
}
