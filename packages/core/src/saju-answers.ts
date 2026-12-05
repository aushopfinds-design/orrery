import type { SajuResult } from './types.ts';

const WORK_PATTERNS: Readonly<Record<string, 'employment' | 'independent'>> = {
  正官: 'employment',
  偏官: 'employment',
  正印: 'employment',
  偏印: 'employment',
  食神: 'independent',
  傷官: 'independent',
  正財: 'independent',
  偏財: 'independent',
  比肩: 'independent',
  劫財: 'independent',
};

const ANSWERS = {
  employment: {
    conclusion: 'A structured job looks like a better fit for you than working on your own.',
    explanation: 'Your work pattern points toward a defined role with clear responsibilities and support you can draw on.',
  },
  independent: {
    conclusion: 'Independent work looks like a better fit for you than a tightly structured job.',
    explanation: 'Your work pattern points toward having room to decide what you offer and how you get the work done.',
  },
  mixed: {
    conclusion: 'A job that gives you room to work independently looks like the best fit.',
    explanation: 'Your chart points to both clear responsibilities and freedom over how you do the work.',
  },
  unclear: {
    conclusion: 'Your chart gives no clear preference between employment and independent work.',
    explanation: 'The two parts of the birth chart used for this question give limited evidence about which work setup fits you.',
  },
} as const;

/** Interpret the two birth-month work indicators without using the hour or luck cycles. */
export function answerEmploymentOrIndependentWork(chart: SajuResult) {
  const month = chart.pillars[2];
  const visible = WORK_PATTERNS[month.stemSipsin];
  const underlying = WORK_PATTERNS[month.branchSipsin];
  const verdict = visible && underlying
    ? visible === underlying ? visible : 'mixed'
    : 'unclear';

  return {
    questionId: 'proof-of-skill' as const,
    verdict,
    ...ANSWERS[verdict],
    evidence: {
      pillar: 'month' as const,
      ganzhi: month.pillar.ganzi,
      stemRelationship: month.stemSipsin,
      branchRelationship: month.branchSipsin,
    },
  };
}
