import { applyBuyerQuestions } from './report/buyer-outline.ts'
import { careerMoneyChartData } from './report/career-money-charts.ts'
import { buildBundleReading, buildCategoryReading } from './report/category-readings.ts'
import { buildCompleteReading } from './report/complete-reading.ts'
import type { IndependentPillarAudit } from './report/independent-personalization.ts'
import { productQuestions, type PaidQuestionProduct } from './report/product-questions.ts'
import type { SajuResult } from './types.ts'

interface ReportAnswerOptions {
  second?: SajuResult
  referenceYear: number
  forecastYear?: number
  periodStart?: string
  periodTimezone?: string
  independentAudit?: IndependentPillarAudit
}

/** Compose an answer for every official question using the same rules as the paid report. */
export function answerReportQuestions(kind: PaidQuestionProduct, chart: SajuResult, options: ReportAnswerOptions) {
  const { second, referenceYear, periodStart, periodTimezone, independentAudit } = options
  const year = Number(periodStart?.slice(0, 4) ?? options.forecastYear ?? referenceYear)
  const questions = productQuestions(kind)
  const titles = Object.fromEntries(questions.map(question => [question.id, question.title]))
  const delivered = (() => {
    if (kind === 'bundle') {
      if (!second) throw new Error('Two birth charts are needed for the collection')
      return buildBundleReading(chart, second, year, referenceYear, periodStart, periodTimezone)
        .fullText.split('\n\nYour Included Reports\n\n')[0]
    }
    if (kind === 'complete') {
      const reading = buildCompleteReading(chart, referenceYear, independentAudit)
      return applyBuyerQuestions(reading.fullText, kind, reading.chapters, reading.periods, 'standalone', [], titles)
    }
    const reading = buildCategoryReading(kind, chart, { second, year, periodStart, periodTimezone })
    const careerYears = kind === 'career' ? careerMoneyChartData(chart, referenceYear).years : []
    return applyBuyerQuestions(reading.fullText, kind, reading.chapters, [], 'standalone', careerYears, titles)
  })()

  const blocks = delivered.split('\n\n')
  const answers = new Map<string, { answer: string; explanation?: string; practicalCheck?: string }>()
  for (const [index, block] of blocks.entries()) {
    if (!block.startsWith('Question: ')) continue
    const match = /^(?:Your Answer|Answer):\s*(\S[\s\S]*)$/.exec(blocks[index + 1] ?? '')
    if (!match) continue
    const details: string[] = []
    let practicalCheck: string | undefined
    for (const next of blocks.slice(index + 2)) {
      const more = /^(Answer detail|What This Means for You|Important Timing|Practical Check|Practical point|Main caution|Bottom Line):\s*(\S[\s\S]*)$/i.exec(next)
      if (!more) break
      if (/^Practical Check$/i.test(more[1])) practicalCheck = more[2]
      else details.push(more[2])
    }
    const explanation = details.join('\n\n')
    answers.set(block.slice('Question: '.length), {
      answer: match[1],
      ...(explanation ? { explanation } : {}),
      ...(practicalCheck ? { practicalCheck } : {}),
    })
  }
  return questions.map(question => {
    const answer = answers.get(question.title)
    if (!answer) throw new Error(`Missing direct answer: ${kind}/${question.id}`)
    return { id: question.id, question: question.title, ...answer }
  })
}
