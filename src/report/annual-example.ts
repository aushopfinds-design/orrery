import { calculateSaju } from '@orrery/core/saju'
import { answerReportQuestions } from '../../packages/core/src/report-answers.ts'
import { FEATURED_QUESTION, featuredAnswerBasis } from '../../packages/core/src/report/featured-answer.ts'
import { CATEGORY_SCENARIOS } from './category-catalog.ts'

/** Public, fictional Aries profiles; both examples use the same fixed calendar window. */
export function annualExampleComparison() {
  const profiles = [
    { label: 'Aries • March 25, 1998 • New York', input: CATEGORY_SCENARIOS[0].first },
    { label: 'Aries • April 12, 1992 • Sydney', input: CATEGORY_SCENARIOS[1].second },
  ]
  const examples = profiles.map(({ label, input }) => {
    const chart = calculateSaju(input)
    const answer = answerReportQuestions('year', chart, {
      referenceYear: 2026, forecastYear: 2027, periodStart: '2027-01', periodTimezone: 'UTC',
    }).find(item => item.id === FEATURED_QUESTION.year)
    if (!answer) throw new Error('Missing annual comparison answer')
    return { label, answer, explanation: featuredAnswerBasis('year', chart, 2027) }
  })
  if (examples[0].answer.answer.trim() === examples[1].answer.answer.trim()) throw new Error('Annual comparison answers must differ')
  return examples
}
