import type { SajuResult } from '../types.ts'
import type { PaidQuestionProduct } from './product-questions.ts'
import { WORKING_LANGUAGE } from './purchase-language.ts'
import { PERSONAL_PROFILES, RELATIONSHIP_PROFILES } from './reading-profiles.ts'
import { timingPoint } from './traditional-analysis.ts'

export const FEATURED_QUESTION = {
  complete: 'personality',
  career: 'two-work-layers',
  compatibility: 'two-styles',
  year: 'annual-work',
  business: 'offer-test',
  wellbeing: 'visible-elements',
  bundle: 'collection-q1',
} as const satisfies Partial<Record<PaidQuestionProduct, string>>

export type FeaturedProduct = keyof typeof FEATURED_QUESTION

export function hasFeaturedQuestion(kind: string): kind is FeaturedProduct {
  return Object.hasOwn(FEATURED_QUESTION, kind)
}

/** A short interpretation of the same chart features used by the featured answer. */
export function featuredAnswerBasis(kind: FeaturedProduct, chart: SajuResult, year: number, second?: SajuResult): string {
  const [, day, month] = chart.pillars
  const style = PERSONAL_PROFILES[day.pillar.stem]
  const need = RELATIONSHIP_PROFILES[day.pillar.branch].need
  const mainWork = WORKING_LANGUAGE[month.stemSipsin].name.en
  const dailyWork = WORKING_LANGUAGE[month.branchSipsin].name.en
  switch (kind) {
    case 'complete':
      return `The part of your chart based on your birth day describes your natural starting point through ${style.focus}. That theme helps explain why ${style.need} can matter to you.`
    case 'career':
    case 'business':
      return month.stemSipsin === month.branchSipsin
        ? `The same theme appears in both parts of your work pattern: ${mainWork}. It connects the work you take on with the tasks you do each day.`
        : `One part of your work pattern points to ${mainWork}, while the daily workload points to ${dailyWork}. The fit described here takes both into account.`
    case 'compatibility': {
      if (!second) throw new Error('Two birth charts are needed for the compatibility explanation')
      const partnerNeed = RELATIONSHIP_PROFILES[second.pillars[1].pillar.branch].need
      return need === partnerNeed
        ? `Both birth charts point to ${need}. That gives you a shared starting point for understanding how each person likes to receive care.`
        : `Your chart points to ${need}. Your partner’s points to ${partnerNeed}, which helps explain why the same gesture may land differently for each of you.`
    }
    case 'year': {
      const annual = timingPoint(chart, year)
      const work = WORKING_LANGUAGE[annual.god].name.en
      const everyday = WORKING_LANGUAGE[annual.innerGod].name.en
      return `The yearly comparison highlights ${work}. It also brings in ${everyday}, which helps describe what that work theme could look like day to day.`
    }
    case 'wellbeing':
      return `The work comparison considers what others see you take responsibility for and what you do in the daily routine. Your daily-work theme is ${dailyWork}. The relationship reading comes from a separate part of the chart, linked to your birth day.`
    case 'bundle':
      return `The birth-day sign supplies the starting style, while the birth-month pattern describes the role you take on around other people. The relationship need comes from a separate part of the birth-day sign, so someone can value one thing at work and need a different kind of support at home.`
  }
}
