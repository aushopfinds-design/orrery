export const CAREER_FOCUS = {
  changingJobs: { questionId: 'two-work-layers', en: 'Changing jobs', ko: '이직과 직업 선택' },
  earningMore: { questionId: 'money-commitments', en: 'Earning more', ko: '수입 늘리기' },
  workingForMyself: { questionId: 'proof-of-skill', en: 'Working for myself', ko: '독립해서 일하기' },
} as const

export type CareerFocus = keyof typeof CAREER_FOCUS

export function isCareerFocus(value: unknown): value is CareerFocus {
  return typeof value === 'string' && Object.hasOwn(CAREER_FOCUS, value)
}
