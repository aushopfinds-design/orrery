import type { CompleteReadingPeriod, ReportChapter } from './complete-reading.ts'
import { deliverCareerAnswer, type CareerYearEvidence } from './career-answer-delivery.ts'
import { deliveredChapter } from './report-delivery.ts'
export const BUYER_OUTLINES = {
  complete: [['personality', "What Shapes Your Life and Destiny?"], ['social', "What Helps You Thrive — and What Holds You Back?"], ['career', "Where Could You Find Your Kind of Success?"], ['money', "How Are You Meant to Make Money?"], ['love', "What Do You Need in Love?"], ['life-challenges', "What Challenges Keep Returning in Your Life?"], ['patterns', "When Might Your Life Change Direction?"], ['balance', "Your Most Important Life Insight"]],
  compatibility: [['two-styles', "How Do You Fit Together?"], ['two-directions', "Why Are You Drawn to Each Other?"], ['close-conversation', "Why Do You See Things Differently?"], ['shared-routine', "Can Your Everyday Lives Fit Together?"], ['shared-money', "Can You Agree About Money?"], ['chart-patterns', "What Brings You Closer — and What Creates Friction?"], ['support-each-other', "How Might the Years Ahead Affect Your Relationship?"], ['shared-week', "What Does This Connection Ask of You?"]],
  year: [['annual-theme', "What Is the Main Story of Your Year?"], ['annual-money', "What Could Shape Your Money This Year?"], ['annual-work', "Where Could Work Take You This Year?"], ['annual-connections', "What Could This Year Bring to Your Love Life?"], ['annual-cycle-context', "What Should You Focus on Each Month?"], ['annual-plan', "When Might You Need Extra Care?"]],
  love: [['love-style', 'How Do You Approach Love?'], ['love-needs', 'What Helps You Feel Secure in a Relationship?'], ['love-attraction', 'What Kind of Connection Draws You In?'], ['love-friction', 'Where Can Relationships Feel Difficult?'], ['love-patterns', 'What Does Your Chart Show About Close Bonds?'], ['love-timing', 'When May Relationship Priorities Shift?'], ['love-outlook', 'How Can You Build a Relationship That Fits You?']],
  career: [['two-work-layers', 'Which Careers Suit Me Best?'], ['proof-of-skill', 'Am I Better Suited to Employment or Independent Work?'], ['money-commitments', 'How Do I Naturally Make Money?'], ['working-style', 'What Tends to Block My Financial Progress?'], ['feedback-and-boundaries', 'When Might My Career or Money Situation Improve?'], ['work-chapters', 'What Do the Next Ten Years Suggest for My Work and Money?'], ['career-plan', 'What Is the Most Important Insight for My Future?']],
  business: [['founder-style', "Were You Born to Build a Business?"], ['offer-test', "What Does Your Chart Say About Starting Out?"], ['team-decisions', "Could a Business Partner Help or Complicate Things?"], ['delivery-capacity', "How Could Your Business Earn and Keep Money?"], ['customer-communication', "When Might Expansion Deserve a Closer Look?"], ['business-chapters', "What Do Your Ten-Year Business Cycles Reveal?"], ['business-plan', "When Should You Be More Careful in Business?"]],
  wellbeing: [['everyday-pace', "Who Are You Beneath the Surface?"], ['visible-elements', "Which Parts of Your Nature Stand Out?"], ['workload-rhythm', "What Tends to Put You Under Pressure?"], ['support-and-space', "What Do You Need From the People Around You?"], ['balance-week', "How Can Your Strengths Become Blind Spots?"]],
} as const
export type BuyerOutlineKind = keyof typeof BUYER_OUTLINES
type AnswerPart = 'lead' | 'lead-with-caution' | 'caution' | 'action' | 'timing' | 'turning-points' | 'next-cycle' | `paragraph:${number}` | `paragraphs:${number}-${number}`
export interface BuyerQuestion { id: string; question: string; source: string; part: AnswerPart; role: string }

/** Seven questions for the six standalone products. The collection keeps its existing question set. */
export const BUYER_QUESTIONS: Record<BuyerOutlineKind, BuyerQuestion[]> = {
  complete: [
    { id: 'personality', question: 'What kind of person am I?', source: 'personality', part: 'lead', role: 'identity' },
    { id: 'social', question: 'What helps me thrive, and what can hold me back?', source: 'social', part: 'lead-with-caution', role: 'strengths-and-limits' },
    { id: 'career', question: 'What kind of career suits me?', source: 'career', part: 'lead', role: 'career-fit' },
    { id: 'money', question: 'How does money work in my life?', source: 'money', part: 'lead', role: 'earning-pattern' },
    { id: 'love', question: 'What is my pattern in love?', source: 'love', part: 'lead', role: 'relationship-need' },
    { id: 'patterns', question: 'What are my biggest life challenges?', source: 'life-challenges', part: 'lead', role: 'recurring-challenge' },
    { id: 'q-turning-points', question: 'When may my life change direction?', source: 'patterns', part: 'turning-points', role: 'turning-point-timing' },
  ],
  career: [
    { id: 'two-work-layers', question: 'Which careers suit me best?', source: 'two-work-layers', part: 'lead', role: 'career-fit' },
    { id: 'proof-of-skill', question: 'Am I better suited to employment or independent work?', source: 'proof-of-skill', part: 'lead', role: 'work-structure-fit' },
    { id: 'money-commitments', question: 'How do I naturally make money?', source: 'money-commitments', part: 'lead', role: 'earning-route' },
    { id: 'working-style', question: 'What tends to block my financial progress?', source: 'working-style', part: 'lead', role: 'financial-blocker' },
    { id: 'feedback-and-boundaries', question: 'When might my career or money situation improve?', source: 'feedback-and-boundaries', part: 'lead', role: 'career-timing' },
    { id: 'work-chapters', question: 'What do the next ten years suggest for my work and money?', source: 'work-chapters', part: 'lead', role: 'long-cycle-work-theme' },
    { id: 'career-plan', question: 'What is the most important insight for my future?', source: 'career-plan', part: 'lead', role: 'career-priority' },
  ],
  compatibility: [
    { id: 'two-directions', question: 'Why are we attracted to each other?', source: 'two-directions', part: 'lead', role: 'attraction' },
    { id: 'two-styles', question: 'What makes us compatible?', source: 'two-styles', part: 'lead', role: 'overall-fit' },
    { id: 'q-conflict', question: 'What tends to cause friction between us?', source: 'close-conversation', part: 'paragraph:3', role: 'conflict-trigger' },
    { id: 'q-love-language', question: 'How do we express love differently?', source: 'close-conversation', part: 'paragraphs:2-3', role: 'care-expression' },
    { id: 'chart-patterns', question: 'How do emotional closeness and everyday compatibility differ?', source: 'chart-patterns', part: 'lead', role: 'closeness-vs-routine' },
    { id: 'shared-week', question: 'What does this connection ask of each of us?', source: 'shared-week', part: 'lead', role: 'mutual-adjustment' },
    { id: 'support-each-other', question: 'Which upcoming periods may affect our relationship themes?', source: 'support-each-other', part: 'lead', role: 'relationship-timing' },
  ],
  year: [
    { id: 'annual-theme', question: 'What is the overall theme of my next 12 months?', source: 'annual-theme', part: 'lead', role: 'year-overview' },
    { id: 'annual-work', question: 'What does this period suggest for my career?', source: 'annual-work', part: 'lead', role: 'career-theme' },
    { id: 'annual-money', question: 'What does it suggest for money?', source: 'annual-money', part: 'lead', role: 'money-theme' },
    { id: 'annual-connections', question: 'What does it suggest for love?', source: 'annual-connections', part: 'lead', role: 'relationship-theme' },
    { id: 'annual-cycle-context', question: 'Which months have more supportive chart relationships?', source: 'annual-cycle-context', part: 'lead', role: 'supportive-months' },
    { id: 'annual-plan', question: 'Which months require closer attention?', source: 'annual-plan', part: 'lead', role: 'caution-months' },
    { id: 'q-year-focus', question: 'What should I focus on most this year?', source: 'annual-plan', part: 'action', role: 'year-priority' },
  ],
  business: [
    { id: 'founder-style', question: 'Does my chart support business-oriented traits?', source: 'founder-style', part: 'lead', role: 'business-fit' },
    { id: 'offer-test', question: 'What kind of business work suits me?', source: 'offer-test', part: 'lead', role: 'offer-and-work-style' },
    { id: 'team-decisions', question: 'Am I better suited to working alone or with partners?', source: 'team-decisions', part: 'lead', role: 'partner-fit' },
    { id: 'customer-communication', question: 'When might expansion deserve a closer look?', source: 'customer-communication', part: 'lead', role: 'expansion-timing' },
    { id: 'delivery-capacity', question: 'What financial risks should I understand?', source: 'delivery-capacity', part: 'lead-with-caution', role: 'financial-risk' },
    { id: 'business-chapters', question: 'What do my upcoming cycles suggest about business activity?', source: 'business-chapters', part: 'lead', role: 'business-cycle' },
    { id: 'business-plan', question: 'What should I be careful about in business?', source: 'business-plan', part: 'caution', role: 'business-caution' },
  ],
  wellbeing: [
    { id: 'everyday-pace', question: 'What is my core personality?', source: 'everyday-pace', part: 'lead', role: 'core-personality' },
    { id: 'visible-elements', question: 'Which parts of my nature stand out?', source: 'visible-elements', part: 'lead', role: 'distinctive-traits' },
    { id: 'workload-rhythm', question: 'What tends to put me under pressure?', source: 'workload-rhythm', part: 'lead', role: 'pressure-trigger' },
    { id: 'q-pressure', question: 'What should I watch for when pressure builds?', source: 'workload-rhythm', part: 'paragraph:1', role: 'pressure-response' },
    { id: 'support-and-space', question: 'What do I need most in relationships?', source: 'support-and-space', part: 'lead', role: 'relationship-need' },
    { id: 'balance-week', question: 'How can my strengths become blind spots?', source: 'balance-week', part: 'lead', role: 'strength-blindspot' },
    { id: 'q-balance-action', question: 'What boundary could help protect my everyday balance?', source: 'balance-week', part: 'action', role: 'daily-boundary' },
  ],
  // This category is included only inside the collection, so it keeps its existing set.
  love: [
    { id: 'love-style', question: 'How do I tend to approach love?', source: 'love-style', part: 'lead', role: 'love-approach' },
    { id: 'love-needs', question: 'What helps me feel secure in a relationship?', source: 'love-needs', part: 'lead', role: 'security-need' },
    { id: 'love-attraction', question: 'What kind of connection suits me?', source: 'love-attraction', part: 'lead', role: 'attraction-pattern' },
    { id: 'love-friction', question: 'What relationship patterns may cause conflict?', source: 'love-friction', part: 'lead', role: 'conflict-pattern' },
    { id: 'q-love-strength', question: 'What is one of my strengths as a partner?', source: 'love-patterns', part: 'lead', role: 'partner-strength' },
    { id: 'love-timing', question: 'When may relationship priorities shift?', source: 'love-timing', part: 'lead', role: 'relationship-timing' },
    { id: 'love-outlook', question: 'What can help me build a relationship that fits?', source: 'love-outlook', part: 'lead', role: 'relationship-fit' },
    { id: 'q-love-friction-detail', question: 'Why might this pattern repeat?', source: 'love-friction', part: 'paragraph:0', role: 'pattern-origin' },
    { id: 'q-love-need-detail', question: 'What kind of care matters most to me?', source: 'love-needs', part: 'paragraph:0', role: 'care-need' },
    { id: 'q-love-timing-detail', question: 'What should I pay attention to in those periods?', source: 'love-timing', part: 'paragraph:0', role: 'timing-attention' },
  ],
}

export const COLLECTION_BUYER_QUESTIONS: Partial<Record<BuyerOutlineKind, BuyerQuestion[]>> = {
  complete: [
    { id: 'personality', question: 'What kind of person am I?', source: 'personality', part: 'lead', role: 'integrated-identity' },
    { id: 'social', question: 'What are my greatest strengths?', source: 'social', part: 'lead', role: 'core-strengths' },
    { id: 'q-hidden-weakness', question: 'What are my hidden weaknesses?', source: 'social', part: 'caution', role: 'hidden-limits' },
    { id: 'career', question: 'What kind of career suits me?', source: 'career', part: 'lead', role: 'career-direction' },
    { id: 'money', question: 'How does money work in my life?', source: 'money', part: 'lead', role: 'money-pattern' },
    { id: 'love', question: 'What is my pattern in love?', source: 'love', part: 'lead', role: 'relationship-pattern' },
    { id: 'patterns', question: 'What are my biggest life challenges?', source: 'life-challenges', part: 'lead', role: 'recurring-challenge' },
    { id: 'q-turning-points', question: 'When are my major turning points?', source: 'patterns', part: 'turning-points', role: 'turning-point-timing' },
    { id: 'q-next-cycle', question: 'What does my next ten-year cycle suggest?', source: 'patterns', part: 'next-cycle', role: 'long-cycle-theme' },
    { id: 'balance', question: 'What is the most important insight about my life?', source: 'balance', part: 'lead', role: 'life-synthesis' },
  ],
  career: [
    { id: 'two-work-layers', question: 'Which careers suit me best?', source: 'two-work-layers', part: 'lead', role: 'career-fit' },
    { id: 'proof-of-skill', question: 'Am I better suited to employment or independent work?', source: 'proof-of-skill', part: 'lead', role: 'work-structure-fit' },
    { id: 'money-commitments', question: 'How do I naturally make money?', source: 'money-commitments', part: 'lead', role: 'earning-route' },
    { id: 'q-earning-strength', question: 'What are my strongest earning abilities?', source: 'money-commitments', part: 'paragraph:0', role: 'earning-strength' },
    { id: 'q-earning-keeping', question: 'Am I better at earning money or keeping it?', source: 'money-commitments', part: 'paragraph:1', role: 'money-retention' },
    { id: 'working-style', question: 'What tends to block my financial progress?', source: 'working-style', part: 'lead', role: 'financial-blocker' },
    { id: 'q-risk', question: 'What should I know about financial risk?', source: 'working-style', part: 'caution', role: 'financial-risk' },
    { id: 'feedback-and-boundaries', question: 'Which upcoming periods deserve attention?', source: 'feedback-and-boundaries', part: 'lead', role: 'career-timing' },
    { id: 'work-chapters', question: 'How do my ten-year cycles affect work and money?', source: 'work-chapters', part: 'lead', role: 'long-cycle-work-theme' },
    { id: 'career-plan', question: 'What is my most important money and career insight?', source: 'career-plan', part: 'lead', role: 'career-money-synthesis' },
  ],
  compatibility: [
    { id: 'two-directions', question: 'Why are we attracted to each other?', source: 'two-directions', part: 'lead', role: 'attraction' },
    { id: 'two-styles', question: 'What makes us compatible?', source: 'two-styles', part: 'lead', role: 'overall-fit' },
    { id: 'close-conversation', question: 'Where are we different?', source: 'close-conversation', part: 'lead', role: 'key-difference' },
    { id: 'q-conflict', question: 'What causes conflict between us?', source: 'close-conversation', part: 'caution', role: 'conflict-trigger' },
    { id: 'q-love-language', question: 'How do we express love differently?', source: 'close-conversation', part: 'paragraphs:0-1', role: 'care-expression' },
    { id: 'chart-patterns', question: 'Where is closeness strongest, and where might daily routines be harder?', source: 'two-styles', part: 'paragraph:0', role: 'closeness-vs-routine' },
    { id: 'shared-week', question: 'What recurring tension should we watch for?', source: 'chart-patterns', part: 'lead', role: 'recurring-tension' },
    { id: 'q-commitment', question: 'What does this connection ask of each of us?', source: 'shared-week', part: 'lead', role: 'mutual-adjustment' },
    { id: 'support-each-other', question: 'Which upcoming periods may affect our relationship themes?', source: 'support-each-other', part: 'lead', role: 'relationship-timing' },
    { id: 'q-connection-insight', question: 'What practical step could strengthen this connection?', source: 'shared-week', part: 'action', role: 'practical-connection-step' },
  ],
  year: [
    { id: 'annual-theme', question: 'What is the overall theme of my next 12 months?', source: 'annual-theme', part: 'lead', role: 'year-overview' },
    { id: 'annual-work', question: 'What does this period suggest for my career?', source: 'annual-work', part: 'lead', role: 'career-theme' },
    { id: 'annual-money', question: 'What does it suggest for money?', source: 'annual-money', part: 'lead', role: 'money-theme' },
    { id: 'annual-connections', question: 'What does it suggest for love?', source: 'annual-connections', part: 'lead', role: 'relationship-theme' },
    { id: 'annual-cycle-context', question: 'Which months have more supportive chart relationships?', source: 'annual-cycle-context', part: 'lead', role: 'supportive-months' },
    { id: 'annual-plan', question: 'Which months require closer attention?', source: 'annual-plan', part: 'lead', role: 'caution-months' },
    { id: 'q-work-shift', question: 'When may work or money themes shift?', source: 'annual-work', part: 'paragraph:0', role: 'career-timing' },
    { id: 'q-relationship-themes', question: 'What relationship themes appear during this period?', source: 'annual-connections', part: 'paragraph:0', role: 'relationship-timing' },
    { id: 'q-key-periods', question: 'What are the three most important periods to understand?', source: 'annual-cycle-context', part: 'paragraph:0', role: 'key-periods' },
    { id: 'q-year-message', question: 'What should I do with this year’s main theme?', source: 'annual-theme', part: 'action', role: 'year-priority' },
  ],
  love: [
    { id: 'love-style', question: 'How do I tend to approach love?', source: 'love-style', part: 'lead', role: 'love-approach' },
    { id: 'love-needs', question: 'What helps me feel secure in a relationship?', source: 'love-needs', part: 'lead', role: 'security-need' },
    { id: 'love-attraction', question: 'What kind of connection suits me?', source: 'love-attraction', part: 'lead', role: 'attraction-pattern' },
    { id: 'love-friction', question: 'What relationship patterns may cause conflict?', source: 'love-friction', part: 'lead', role: 'conflict-pattern' },
    { id: 'q-love-strength', question: 'What is one of my strengths as a partner?', source: 'love-patterns', part: 'lead', role: 'partner-strength' },
    { id: 'love-timing', question: 'When may relationship priorities shift?', source: 'love-timing', part: 'lead', role: 'relationship-timing' },
    { id: 'love-outlook', question: 'What can help me build a relationship that fits?', source: 'love-outlook', part: 'lead', role: 'relationship-fit' },
    { id: 'q-love-friction-detail', question: 'Why might this pattern repeat?', source: 'love-friction', part: 'paragraph:0', role: 'pattern-origin' },
    { id: 'q-love-need-detail', question: 'What kind of care matters most to me?', source: 'love-needs', part: 'paragraph:0', role: 'care-need' },
    { id: 'q-love-timing-detail', question: 'What should I pay attention to in those periods?', source: 'love-timing', part: 'paragraph:0', role: 'timing-attention' },
  ],
}

export function applyBuyerQuestions(text: string, kind: BuyerOutlineKind, chapters: ReportChapter[], periods: CompleteReadingPeriod[] = [], set: 'standalone' | 'collection' = 'standalone', careerYears: CareerYearEvidence[] = [], questionTitles: Record<string, string> = {}): string {
  const byId = new Map(chapters.map(chapter => [chapter.id, chapter]))
  const buyerQuestions = set === 'collection' ? COLLECTION_BUYER_QUESTIONS[kind] ?? BUYER_QUESTIONS[kind] : BUYER_QUESTIONS[kind]
  const questionsBySource = new Map<string, BuyerQuestion[]>()
  for (const question of buyerQuestions) {
    // The annual focus question draws its action from the annual-theme chapter,
    // while remaining next to the annual-plan chapter in the delivered order.
    const source = kind === 'year' && question.role === 'year-priority' ? 'annual-theme' : question.source
    if (!byId.has(source)) throw new Error(`Missing answer source: ${kind}/${source}`)
    questionsBySource.set(source, [...(questionsBySource.get(source) ?? []), question])
  }
  for (const [source, questions] of questionsBySource) {
    const chapter = byId.get(source)!, used = new Set<string>()
    const answer = (question: BuyerQuestion) => {
      let lead = chapter.lead
      let paragraphs: string[] = []
      if (kind === 'complete' && question.id === 'balance') {
        lead = `The most important life insight is that ${chapter.lead.charAt(0).toLowerCase()}${chapter.lead.slice(1)}`
      } else if (kind === 'year' && question.role === 'year-priority') {
        const annualTheme = byId.get('annual-theme')
        lead = annualTheme?.tryThis ?? chapter.tryThis
        const annualWorkTheme = annualTheme?.lead.match(/(?:the chart points to|clearest work theme is:)\s*(.+?)(?:\s+at work;|\s+In close relationships,)/iu)?.[1]?.trim()
        if (annualWorkTheme) {
          lead = `Your main work priority this year is ${annualWorkTheme}. ${lead}`
        }
        // Make the answer a clear, self-contained takeaway rather than
        // repeating the same "focus" wording in the next sentence.
        if (!annualWorkTheme && /^Focus on the chart-linked work theme for this year:/i.test(lead)) {
          lead = lead.replace(/^Focus on the chart-linked work theme for this year: /i, 'The chart’s main work theme is ')
          lead = lead.replace(/ Check that duties and standards are clear\.?$/i, '').replace(/ Check that roles define your duties and standards, while leaving time for close relationships\.?$/i, '')
        }
        if (lead === 'Set the staffing, time and decision-making power before raising the target.') {
          lead += ' If someone asks for a bigger result, agree on who can make decisions and what help is available first.'
        }
        const relationshipLine = byId.get('annual-connections')?.paragraphs.find(line => /setting the pace so firmly that the other person has too little room to disagree/i.test(line))
        if (relationshipLine) lead += ' In close relationships, ask the other person what pace feels right before settling plans.'
        paragraphs = []
      } else if (kind === 'year' && question.role === 'career-theme') {
        // Keep the annual work reason; the natal work-fit detail is answered
        // separately and should not pull this answer back to the usual pattern.
        paragraphs = chapter.paragraphs.slice(0, 1)
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'year' && question.role === 'year-overview') {
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'year' && question.role === 'caution-months') {
        const details = chapter.paragraphs.filter(line => /^[A-Z][a-z]+ (?:19|20|21)\d{2}:/u.test(line)).slice(0, 3)
        paragraphs = [details.slice(0, Math.ceil(details.length / 2)).join('\n'), details.slice(Math.ceil(details.length / 2)).join('\n')].filter(Boolean)
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'year' && question.role === 'money-theme') {
        const annualBasis = chapter.paragraphs[0]
        const chartBasis = chapter.paragraphs[1]
        lead = lead.replace(
          /^For (.+?), Income is linked indirectly with dependable work and recognised responsibility\. A title that adds duties without matching pay is the financial pressure to notice\./,
          'For $1, the clearest money pressure to watch is accepting extra duties without matching pay. Your chart links income indirectly to dependable work and recognised responsibility.',
        )
        lead = lead.replace(/^(For \w+ \d{4} through \w+ \d{4}, )([A-Z])(?=[a-z])/u, (_, period: string, initial: string) => period + initial.toLowerCase())
        paragraphs = [annualBasis, chartBasis].filter((line): line is string => Boolean(line))
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'year' && question.role === 'relationship-theme') {
        paragraphs = chapter.paragraphs.slice(0, 1)
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'year' && question.role === 'supportive-months') {
        const details = chapter.paragraphs.filter(line => /^[A-Z][a-z]+ (?:19|20|21)\d{2}:/u.test(line)).slice(0, 6)
        paragraphs = [details.slice(0, Math.ceil(details.length / 2)).join('\n'), details.slice(Math.ceil(details.length / 2)).join('\n')].filter(Boolean)
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'business' && question.role === 'partner-fit') {
        paragraphs = chapter.paragraphs.slice(0, 1).map(line => line.split(/(?<=[.!?])\s/u)[0])
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'business' && question.role === 'expansion-timing') {
        paragraphs = chapter.paragraphs.slice(0, 1)
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'compatibility' && question.role === 'attraction' && set === 'standalone') {
        const perspectives = [chapter.lead, ...chapter.paragraphs]
        const yours = perspectives.find(line => /^From your side:|^You:/.test(line))
        const theirs = perspectives.find(line => /^From your partner(?:'|’)s side:|^Your partner:/.test(line))
        const privateConnection = chapter.paragraphs.find(line => /^The day signs (?:also|show)/.test(line))
        const cleanPerspective = (line: string | undefined, prefix: RegExp) => line?.replace(prefix, '').replace(/^(?:The )?attraction may be\s*/i, '').replace(/\.\s+[\s\S]*$/u, '').replace(/\s+stand out[.!?]*$/i, '').replace(/[.!?]+$/u, '').trim().replace(/fresh ideas and someone who says what they think/iu, 'fresh ideas and open communication').replace(/^(.+?) may feel (.+)$/i, '$1 that feels $2').replace(/^./u, char => char.toLowerCase())
        if (yours && theirs) {
          const yourDraw = cleanPerspective(yours, /^(?:From your side:|You:)\s*/)
          const partnerDraw = cleanPerspective(theirs, /^(?:From your partner(?:'|’)s side:|Your partner:)\s*/)
          lead = yourDraw === partnerDraw
            ? `Both directions point to a shared draw: you may each be drawn to ${yourDraw} in the connection. The chart cannot confirm either person’s actual feelings.`
            : `You may be drawn to what your partner brings: ${yourDraw}. Your partner may be drawn to what you bring: ${partnerDraw}. The chart cannot confirm either person’s actual feelings.`
          if (privateConnection?.includes('form a friction pattern')) {
            lead += ' The private-life comparison points to different instincts about personal choices. That difference can coexist with the attraction pattern described above.'
          } else if (privateConnection?.includes('form a direct link')) {
            lead += ' The private-life comparison shows a link that may support closeness; it does not promise a particular relationship outcome.'
          }
        }
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'compatibility' && question.role === 'overall-fit') {
        // State the fit pattern directly, using the personal-life comparison
        // only to qualify the conclusion. Q5 keeps the fuller comparison.
        const noPrivateSignal = /private-life chart comparison shows no clear tie or clash/u.test(lead)
        const privateChoiceDifference = /private-life chart comparison shows a difference in how you may handle personal choices/u.test(lead)
        const privatePlanLink = /private-life chart comparison shows a link that can support shared plans/u.test(lead)
        if (lead.startsWith('This match shares a similar need for care:')) {
          lead = lead.replace('You have common ground, but you may both wait for the other to offer it first.',
            noPrivateSignal
              ? 'This shared care is your clearest point of fit.'
              : 'This shared care is your clearest point of fit.')
        } else if (lead.startsWith('You and your partner share a need for warm attention')) {
          lead = lead.replace('This is your clearest point of common ground; it does not mean you will show care in the same way.',
            privateChoiceDifference
              ? 'This is your clearest common ground, while the chart also points to a difference in personal choices.'
              : 'This is your clearest point of common ground.')
        } else if (lead.startsWith('This match asks for different kinds of care:')) {
          lead = lead.replace('Your point of fit is learning to recognise these as different requests, not a lack of care.',
            privatePlanLink
              ? 'Your private-life chart link may support shared plans, while your care needs differ; this is a positive signal, not a promise.'
              : noPrivateSignal
                ? 'Your fit comes from giving both needs room.'
                : 'Your fit comes from giving both needs room.')
        }
        lead = lead.replace(/\s+(?:The |Your )private-life chart comparison shows [\s\S]*?(?:relationship will work|difficult|difference|no clear tie or clash)[.!?]?$/u, '')
        lead = lead.replace(/\s+Private closeness is a clearer strength than sharing a daily routine:[\s\S]*$/u, '')
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'compatibility' && question.role === 'closeness-vs-routine' && set === 'standalone') {
        // Separate emotional closeness from daily fit in a few personal lines.
        const closeness = /For emotional closeness,\s*(.*?)(?:\.|$)/iu.exec(lead)?.[1]
        const routine = byId.get('shared-routine')
        const noRoutineSignal = /^The chart does not show a clear routine you naturally share\./u.test(routine?.lead ?? '')
        const yourRoutine = routine?.paragraphs.find(line => /^Your everyday pattern: /u.test(line))?.replace(/^Your everyday pattern: /u, '').split(/(?<=[.!?])\s/u)[0].replace(/[.!?]+$/u, '')
        const partnerRoutine = routine?.paragraphs.find(line => /^Your partner(?:'|’)s everyday pattern: /u.test(line))?.replace(/^Your partner(?:'|’)s everyday pattern: /u, '').split(/(?<=[.!?])\s/u)[0].replace(/[.!?]+$/u, '')
        const lowerFirst = (value: string) => value ? value.charAt(0).toLowerCase() + value.slice(1) : value
        const sameRoutine = yourRoutine && partnerRoutine
          && yourRoutine.replace(/\s+/gu, ' ').trim().toLocaleLowerCase() === partnerRoutine.replace(/\s+/gu, ' ').trim().toLocaleLowerCase()
        const routineSummary = noRoutineSignal
          ? 'Your charts do not point to one shared daily routine.'
          : yourRoutine && partnerRoutine
            ? sameRoutine
              ? `You share this daily pattern: ${lowerFirst(yourRoutine)}.`
              : `For you, ${lowerFirst(yourRoutine)}. For your partner, ${lowerFirst(partnerRoutine)}.`
            : routine?.lead?.split(/(?<=[.!?])\s/u)[0] ?? ''
        const emotional = closeness === 'no single pattern stands out in your private needs'
          ? 'The emotional comparison shows no strong pull or conflict on its own. How you respond to each other matters more here.'
          : closeness ? `Emotionally, ${closeness}.` : undefined
        lead = [emotional ?? lead.split(/(?<=[.!?])\s/u)[0], routineSummary,
          'Agree who owns one recurring task and when to ask for help.'].filter(Boolean).join(' ')
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'compatibility' && question.role === 'mutual-adjustment' && set === 'standalone') {
        // Keep the final answer focused on what each person can adjust; earlier
        // answers already cover needs, pressure patterns and day/routine links.
        if (/You both need warm attention and time for your own interests\./u.test(lead)) {
          lead = 'Because you share this need, each of you can give focused attention while protecting time for separate interests. Your shared adjustment is to make room for both connection and independence.'
        }
        lead = lead.replace(/\s+Understanding the difference is more useful than a compatibility percentage\.?$/iu, '')
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'wellbeing' && question.role === 'core-personality') {
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'wellbeing' && question.role === 'distinctive-traits') {
        // Use the personal interpretation that connects work and relationships;
        // the element-count discussion belongs with the chart explanation.
        lead = chapter.paragraphs.find(line => /public role|work role|parts of your nature/i.test(line)) ?? chapter.lead
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'wellbeing' && question.role === 'daily-boundary') {
        lead = chapter.tryThis
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'wellbeing' && question.role === 'pressure-trigger') {
        lead = chapter.lead.split(/(?<=[.!?])\s/u)[0]
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'business' && question.role === 'financial-risk') {
        const moneyPattern = chapter.lead.toLowerCase()
        lead = moneyPattern.includes('combines repeat customers with new deals')
          ? 'Your main financial risk is relying on new-deal income to cover ongoing delivery for repeat customers before payment is secure.'
          : moneyPattern.includes('repeat sales and clearly priced ongoing work')
            ? 'Your main financial risk is underpricing ongoing service: repeat sales can still require costs after payment.'
            : moneyPattern.includes('finding buyers and making deals')
              ? 'Your main financial risk is uneven cash flow: income depends on new buyers, so fees can vary between deals.'
            : moneyPattern.includes('small income clue connected with')
              ? 'Your main financial risk is paying business costs before customer demand and paid sales are clear.'
              : moneyPattern.includes('does not give a clear direct business money route')
                ? 'Your main financial risk is taking on fixed costs before a direct business income route is clear.'
                : 'Your main financial risk is counting a promising deal as income before payment arrives.'
        paragraphs = chapter.paragraphs.filter(line => line !== chapter.lead).slice(0, 2)
      } else if (kind === 'business' && question.role === 'business-fit') {
        const evidence = chapter.paragraphs.find(line => /^(?:This comes from|Your work pattern|Your chart connects|The chart links|The work-related chart signs connect)/i.test(line))
        lead = chapter.lead.replace(/An expertise-led service/gi, 'A service built around a skill you know well')
          .replace(/expertise-led service/gi, 'a service built around a skill you know well')
          .replace(/the commercial side/gi, 'finding paying customers')
        paragraphs = [evidence, chapter.tryThis].filter((line): line is string => Boolean(line))
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'business' && question.role === 'offer-and-work-style') {
        // Keep this answer about the kind of work that fits; expansion timing
        // and broad-launch cautions belong in the later business questions.
        lead = chapter.lead
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'compatibility' && question.role === 'conflict-trigger') {
        const friction = chapter.paragraphs.find(line => /^(?:Your likely friction is|The practical tension for Person A is)/.test(line))
        lead = friction?.startsWith('Your likely friction is')
          ? (() => {
              const parts = friction.match(/^Your likely friction is (.*?); your partner’s is (.*?)\.$/)
              if (!parts) return friction.replace(/^Your likely friction is /, 'The likely friction is ')
              const yourFriction = parts[1].toLowerCase()
              const partnerFriction = parts[2].toLowerCase()
              if (yourFriction === partnerFriction) {
                if (set === 'standalone' && yourFriction.includes('taking a request for space')) {
                  return 'When either of you asks for space, the other may read it as rejection. Say whether you need time alone or reassurance, and when you will reconnect.'
                }
                return `You may both react to tension by ${parts[1]}. This can leave the same need unspoken on both sides, so name what would help before the conversation stalls.`
              }
              if (set === 'standalone' && yourFriction.includes('solving a problem before asking what help is wanted') && partnerFriction.includes('offering an answer before hearing how the problem feels')) {
                return 'You may move to solve a problem before asking what help is wanted; your partner may answer before hearing how the problem feels. The feeling behind the problem can then go unheard.'
              }
              if (set === 'standalone' && yourFriction.includes('hoping someone notices a need you have not said aloud') && partnerFriction.includes('taking a request for space')) {
                return 'You may hope an unspoken need will be noticed; your partner may read a request for space as rejection. One of you may need reassurance while the other needs room.'
              }
              if (set === 'standalone' && yourFriction.includes('taking a request for space') && partnerFriction.includes('solving a problem before asking what help is wanted')) {
                return 'A request for space may feel like rejection to you, while your partner may start solving before checking what help is wanted. The moment can become tense before either request is clear.'
              }
              return `Your friction point is ${parts[1]}; your partner’s is ${parts[2]}. A tense moment may start when your response meets the different signal your partner is watching for. Say what you need before either of you assumes what the other meant.`
            })()
          : friction
            ? `A likely friction point is ${friction.split('Person A is ')[1]?.split(';')[0] ?? 'a difference in private-life preferences'} for Person A, and ${friction.split('for Person B it is ')[1]?.split('.')[0] ?? 'a different reading of the same situation'} for Person B.`
            : chapter.paragraphs.find(line => /^Your partner: /.test(line)) ?? chapter.paragraphs[3] ?? chapter.guidance.watchFor[0] ?? chapter.lead
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'compatibility' && question.role === 'relationship-timing' && set === 'standalone') {
        // The year comparison is the answer; keep its tailored action below,
        // without repeating another general relationship explanation.
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'compatibility' && question.role === 'care-expression') {
        const firstCare = chapter.paragraphs.find(line => /^You: /.test(line))
        const secondCare = chapter.paragraphs.find(line => /^Your partner: /.test(line))
        const careStyle = (line: string, prefix: RegExp) => line.replace(prefix, '').split(/(?<=[.!?])\s/)[0]
        const expressCare = (text: string) => {
          if (/Privacy and being understood without constant explanation/i.test(text)) return 'show care by respecting private thinking time and trying to understand without asking for repeated explanations.'
          if (/Equality and room to make your own choices/i.test(text)) return 'show care by treating your partner as an equal and respecting their choices.'
          if (/Friends, social plans and personal freedom/i.test(text)) return 'show care by making room for couple time as well as each person’s social plans and freedom.'
          if (/Reassurance, continuity and feeling understood/i.test(text)) return 'show care through steady check-ins, keeping promises and listening without rushing to correct.'
          if (/Care tends to be shown through ordinary acts/i.test(text)) return 'show care through ordinary acts such as making time, preparing food or making daily life more comfortable.'
          if (/honest exchange rather than polite silence/i.test(text)) return 'show care by saying what is wrong honestly and inviting the other person to do the same.'
          if (/honest conversation matters more than polite silence/i.test(text)) return 'show care by speaking honestly while making room for your partner’s point of view.'
          if (/Equality matters more than being managed/i.test(text)) return 'show care by treating your partner as an equal and leaving room for each person to make choices.'
          if (/Friends, social commitments and personal freedom/i.test(text)) return 'show care by including your partner in plans while being clear about time reserved for friends or personal interests.'
          if (/Keeping promises|practical commitments/i.test(text)) return 'show care by following through on promises and handling practical commitments reliably.'
          if (/Generosity|shared experiences/i.test(text)) return 'show care by sharing experiences and offering generosity without assuming the other person wants the same thing.'
          if (/decisiveness|intensity/i.test(text)) return 'show care by taking initiative when it helps, while checking that your partner wants you to step in.'
          if (/Clear commitment and respectful behaviour/i.test(text)) return 'show care through respectful actions and clear commitments, while also saying what you feel.'
          if (/respect and a clear place/i.test(text)) return 'show care through respect, clear commitment and making your partner’s place in your life easy to understand.'
          if (/focused conversation|direct conversation/i.test(text)) return 'show care by making space for an honest conversation and staying with the other person’s point of view.'
          if (/ordinary acts|practical help/i.test(text)) return 'show care through practical help, after checking what kind of support is wanted.'
          return text.replace(/\s+/g, ' ').trim()
        }
        const yourCare = firstCare ? expressCare(careStyle(firstCare, /^You: /)) : ''
        const partnerCare = secondCare ? expressCare(careStyle(secondCare, /^Your partner: /)) : ''
        const loveExpression = (text: string) => {
          const match = /^show care (by|through)\s*(.*)$/i.exec(text)
          return { preposition: match?.[1]?.toLowerCase() ?? 'through', action: (match?.[2] ?? text).replace(/[.!?]+$/u, '') }
        }
        const yourExpression = loveExpression(yourCare)
        const partnerExpression = loveExpression(partnerCare)
        const interactionExample = yourCare.includes('respecting private thinking time') && partnerCare.includes('practical help')
          ? 'If you need time to think, agree when your partner will check back; if your partner offers help, ask what would be useful before stepping in.'
          : yourCare.includes('practical help') && partnerCare.includes('respecting private thinking time')
            ? 'If your partner needs time to think, agree when you will check back; if you offer help, ask what would be useful before stepping in.'
            : yourCare.includes('steady check-ins') && partnerCare.includes('steady check-ins')
              ? 'A brief check-in followed by keeping one promise you made makes this shared style visible.'
            : yourCare.includes('following through on promises') && partnerCare.includes('following through on promises')
              ? 'Keeping a promise is a clear shared sign of care.'
              : yourCare.includes('speaking honestly') && partnerCare.includes('steady check-ins')
                ? 'When you share a concern, your partner can first reflect what they heard; agree when to check back and follow through.'
                : yourCare.includes('steady check-ins') && partnerCare.includes('speaking honestly')
                  ? 'When your partner shares a concern, reflect what you heard first; agree when to check back and follow through.'
                  : yourCare.includes('following through on promises') && partnerCare.includes('respecting private thinking time')
                    ? 'Keep the shared commitment, agree when quiet time is protected, and say clearly when you are ready to reconnect.'
                    : yourCare.includes('respecting private thinking time') && partnerCare.includes('following through on promises')
                      ? 'Your partner can keep the shared commitment, while you agree when quiet time is protected and when you are ready to reconnect.'
                      : yourCare.includes('speaking honestly') && partnerCare.includes('practical help')
                        ? 'For example, an honest conversation can be paired with practical help that was asked for.'
                        : yourCare.includes('practical help') && partnerCare.includes('speaking honestly')
                          ? 'For example, your honest conversation can be paired with practical help that was asked for.'
                          : (yourCare.includes('Focused conversation') || yourCare.includes('making space for an honest conversation')) && partnerCare.includes('practical help')
                            ? 'For example, stay with the concern first, then offer practical help once your partner asks for it.'
                          : ''
        lead = firstCare && secondCare
          ? yourCare === partnerCare
            ? `You and your partner may express love in a similar way: ${yourExpression.action}.${interactionExample ? ` ${interactionExample}` : ''}`
            : `You may express love ${yourExpression.preposition} ${yourExpression.action}; your partner may express it ${partnerExpression.preposition} ${partnerExpression.action.replace('what you feel', 'what they feel').replaceAll('your partner’s', 'your').replace('your partner wants', 'you want')}.${interactionExample ? ` ${interactionExample}` : ''}`
          : `${chapter.paragraphs[0] ?? 'Your chart gives one clue about how care may be recognised.'} ${chapter.paragraphs[1] ?? 'Your partner’s chart gives a separate clue.'}`
        // Q5 asks what the partners visibly do. Avoid repeating Q1/Q3's
        // emotional needs and avoid turning chart tendencies into facts.
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
        paragraphs = []
      } else if (kind === 'wellbeing' && question.role === 'pressure-response') {
        // Keep this answer about the response as pressure builds, separate
        // from Q3's trigger and Q1's general personality description.
        const personalResponse = chapter.paragraphs.find(line => /^Under pressure, your personal chart links /i.test(line))
        const warning = personalResponse
          ?? chapter.paragraphs.find(line => /^A distinct daily pressure response is /i.test(line))
          ?? chapter.paragraphs.find(line => /^(?:The pressure to watch is|Under pressure, watch for|As demands build|Under pressure, you may)/i.test(line))
          ?? chapter.guidance.watchFor.find(line => line !== chapter.lead && !chapter.paragraphs.includes(line))
          ?? chapter.guidance.watchFor[0]
          ?? chapter.paragraphs[0]
          ?? chapter.lead
        lead = personalResponse
          ? warning
          : warning.replace(/^The pressure to watch is that\s*/i, 'As pressure builds, ').replace(/^The pressure to watch is\s*/i, 'As pressure builds, ').replace(/^Under pressure, watch for\s*/i, 'As pressure builds, ').replace(/\s+This theme appears in both parts of your birth-month reading, so it may keep coming up in your routine\./i, '. This can recur in your routine because the same theme appears in both parts of your birth-month reading.')
            .replace(/^A distinct daily pressure response is /i, 'As pressure builds, ')
        if (!personalResponse) lead = lead.split(/(?<=[.!?])\s/u)[0]
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'wellbeing' && question.role === 'strength-blindspot') {
        const blindSpot = chapter.paragraphs.find(line => line.startsWith('A strength becomes a blind spot'))
        lead = blindSpot ?? chapter.lead
        paragraphs = lead === chapter.lead ? [] : [chapter.lead]
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'wellbeing' && question.role === 'relationship-need') {
        const support = chapter.paragraphs.find(line => line.startsWith('The support that suits this side'))
        paragraphs = support ? [support.split(/\s+The setting matters too:/i)[0]] : []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'complete' && question.role === 'strengths-and-limits') {
        lead = chapter.lead
        paragraphs = chapter.paragraphs.slice(0, 2)
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'complete' && question.role === 'earning-pattern' && set === 'standalone') {
        // The lead already states the chart-supported earning route and its limit.
        // Omit internal chart-location detail that made this answer harder to use.
        paragraphs = []
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'business' && question.id === 'business-plan') {
        const timingLines = chapter.paragraphs.filter(line => /^Why \d{4} is highlighted here/.test(line))
        const years = [...new Set(timingLines.map(line => /^Why (\d{4})/.exec(line)?.[1]).filter((year): year is string => Boolean(year)))]
        lead = years.length
          ? `In ${new Intl.ListFormat('en').format(years)}, watch for commitments that could stretch your time or raise delivery costs.`
          : chapter.paragraphs.find(line => /^Give commitments in|^No period stands out/.test(line)) ?? chapter.guidance.watchFor[0] ?? chapter.lead
        paragraphs = timingLines.slice(0, 3).map((line, index) => {
          const year = /^Why (\d{4})/.exec(line)?.[1] ?? 'This year'
          const plain = line.replace(/^Why \d{4} is highlighted here: /, `${year}: `)
          if (/An adjustment pattern links this period with your work side\./i.test(plain)) {
            const check = [
              'Check who can change a deadline before accepting more work.',
              'Compare the work already booked with the hours available.',
              'Agree on the cost of rescheduling an order before taking a deposit.',
            ][index]
            return plain.replace(/An adjustment pattern links this period with your work side\./i, check)
          }
          const workloadCheck = [
            'Check whether new orders would push back deliveries you have already promised.',
            'Compare the cost of extra help with the fee for a rush order.',
            'Allow for delays if regular clients and new orders need the same hours.',
          ][index]
          return plain.replace(/A direct clash links this period with your work side\./i, workloadCheck).replace(/This period brings /i, 'This year adds ')
        })
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (kind === 'business' && question.id === 'business-chapters') {
        const cycles = chapter.paragraphs.filter(line => /^From the calculated start |^No current or upcoming ten-year cycle/.test(line))
        const years = chapter.paragraphs.filter(line => /^\d{4} yearly comparison:/.test(line))
        const annualYears = [...new Set(years.map(line => Number(/^(\d{4}) yearly comparison:/.exec(line)?.[1])).filter(year => Number.isInteger(year) && year >= 1900))].sort((a, b) => a - b)
        const annualRange = annualYears.length
          ? annualYears[0] === annualYears.at(-1) ? String(annualYears[0]) : `${annualYears[0]}–${annualYears.at(-1)}`
          : 'the checked annual range'
        const uncertainCycle = chapter.evidence.some(line => /approximate calculated start \(birth hour unknown\)/iu.test(line))
        const cycleUnavailable = chapter.evidence.some(line => /No current or upcoming ten-year cycle is available/iu.test(line))
        const firstAnnualTheme = years[0]?.match(/^(\d{4}) yearly comparison:[^—]*—\s*(.+?)(?:\.|$)/u)
        const longTermThemes: Array<{ year: string; annual: string; cycle: string }> = []
        let comparisonYear = ''
        for (const line of chapter.paragraphs) {
          comparisonYear = /^(\d{4}) yearly comparison:/.exec(line)?.[1] ?? comparisonYear
          const themes = /This period brings (.+?) alongside the ten-year theme of (.+?)\./u.exec(line)
          if (comparisonYear && themes && !longTermThemes.some(item => item.cycle === themes[2])) {
            longTermThemes.push({ year: comparisonYear, annual: themes[1], cycle: themes[2] })
          }
        }
        lead = cycles.length
          ? `The calculated business-cycle emphasis is: ${cycles.slice(0, 2).join(' ')}`
          : uncertainCycle
              ? `Your birth time is unknown, so the ten-year cycle start dates are approximate and I cannot confirm a long-term business phase. ${longTermThemes.length
              ? `The yearly comparison highlights this short-term work theme for ${longTermThemes[0].year}: ${longTermThemes[0].annual}. Treat it as a planning prompt.`
              : firstAnnualTheme
                ? `The yearly comparison highlights this short-term work theme for ${firstAnnualTheme[1]}: ${firstAnnualTheme[2].replace(/\.$/u, '')}. Treat it as a planning prompt.`
                : `The yearly comparisons for ${annualRange} remain shorter-term prompts.`} Check actual staffing, delivery time and paid demand before increasing orders; this reading does not set a launch date.`
            : cycleUnavailable
              ? `A ten-year business-cycle theme is not available in ${annualRange}. ${firstAnnualTheme
                ? `The yearly comparison highlights this short-term work theme for ${firstAnnualTheme[1]}: ${firstAnnualTheme[2].replace(/\.$/u, '')}. Use it as a planning prompt.`
                : `The yearly comparisons for ${annualRange} remain shorter-term themes.`} Check actual staffing, delivery time and paid demand before increasing orders; this reading does not set a launch date.`
            : `I cannot identify a clear new long-term business phase in ${annualRange}. ${longTermThemes.length > 1
              ? `In ${longTermThemes[0].year}, the annual work theme of ${longTermThemes[0].annual} sits alongside the longer-term chart theme of ${longTermThemes[0].cycle}. By ${longTermThemes[1].year}, the longer-term theme shifts to ${longTermThemes[1].cycle}.`
              : longTermThemes.length === 1
                ? `In ${longTermThemes[0].year}, the annual work theme of ${longTermThemes[0].annual} sits alongside the longer-term chart theme of ${longTermThemes[0].cycle}.`
                : `The yearly comparisons for ${annualRange} still offer shorter-term themes to review.`} Before increasing orders, check actual staffing, delivery time and paid demand against these needs. This comparison does not set a launch date.`
        paragraphs = years.filter(line => /Opening|extra pressure|extra-care|caution/i.test(line)).slice(0, 3).map(line => line.replace(/^(\d{4}) yearly comparison:/, '$1:').replace(/An adjustment pattern links this period with your work side\./i, 'The comparison points to changes in work arrangements; clarify roles and deadlines.').replace(/A direct clash links this period with your work side\./i, 'The comparison puts pressure on the work setup; check capacity, deadlines and payment terms.').split(/(?<=[.!?])\s/).slice(0, 2).join(' '))
        chapter.paragraphs.forEach(line => used.add(line))
      } else if (question.part === 'lead-with-caution') {
        lead = chapter.lead
        paragraphs = [...chapter.paragraphs, chapter.guidance.watchFor[0], chapter.tryThis].filter((line): line is string => Boolean(line))
      } else if (question.part === 'caution') {
        lead = chapter.guidance.watchFor[0] ?? chapter.tryThis
        paragraphs = chapter.tryThis ? [chapter.tryThis] : []
      } else if (question.part === 'action') {
        lead = chapter.tryThis || chapter.lead
        paragraphs = chapter.guidance.keepClose
      } else if (question.part === 'timing') {
        const index = chapter.paragraphs.findIndex(line => /\b20\d\d\b|cycle|period|month|year/i.test(line))
        lead = index >= 0 ? chapter.paragraphs[index] : chapter.tryThis
        paragraphs = index >= 0 ? chapter.paragraphs.slice(index + 1, index + 2) : []
      } else if (question.part === 'turning-points') {
        const selectedYears = chapter.paragraphs.filter(line => /^Why \d{4}/.test(line)).slice(0, kind === 'complete' ? 1 : 3)
        if (set === 'standalone' && kind === 'complete') {
          lead = chapter.lead
          // Keep Q7 focused on its strongest annual comparison. Full cycle
          // details remain in the report's dedicated timing chapters.
          // The lead already names the selected year and explains its theme;
          // retain only the follow-up implication, not a second restatement.
          paragraphs = selectedYears.map(line => line.replace(/^Why \d{4}[^:]*:\s*/, '').split(/(?<=[.!?])\s/).slice(1).join(' ')).filter(Boolean)
          chapter.paragraphs.forEach(line => used.add(line))
        } else {
          lead = chapter.lead
          const nextCycle = periods[1]
          paragraphs = [...chapter.paragraphs.filter(line => /\b20\d\d\b/.test(line)), ...(set === 'standalone' && nextCycle ? [`Your next ten-year cycle is ${nextCycle.period} (${nextCycle.pillar}). ${nextCycle.paragraphs[1] ?? nextCycle.paragraphs[0]}`] : [])]
        }
      } else if (question.part === 'next-cycle') {
        const current = periods[0]
        const next = periods[1]
        if (!next) {
          lead = 'No next ten-year cycle is available in the supported calculation range, so this report does not invent a later cycle or timing conclusion.'
          paragraphs = []
        } else {
          lead = `Your next ten-year cycle is ${next.period} (${next.pillar}). ${next.paragraphs[1] ?? next.paragraphs[0]}`
          paragraphs = [
            ...(current ? [`Your current cycle is ${current.period} (${current.pillar}); the next cycle marks a change from that emphasis.`] : []),
            ...next.paragraphs.slice(2, 5),
          ]
        }
      } else if (question.part.startsWith('paragraphs:')) {
        const match = /^(\d+)-(\d+)$/.exec(question.part.slice('paragraphs:'.length))
        const start = Number(match?.[1]), end = Number(match?.[2])
        const selected = Number.isInteger(start) && Number.isInteger(end) && end >= start ? chapter.paragraphs.slice(start, end + 1) : []
        lead = selected[0] ?? chapter.tryThis
        paragraphs = selected.slice(1)
      } else if (question.part.startsWith('paragraph:')) {
        const index = Number(question.part.slice('paragraph:'.length))
        lead = chapter.paragraphs[index] ?? chapter.tryThis
        paragraphs = []
      }
      if (!lead?.trim()) throw new Error(`Empty buyer answer: ${kind}/${question.id}`)
      if (kind === 'career' && set === 'standalone') {
        return deliverCareerAnswer(question.id, byId.get(question.source)!, careerYears)
      }
      if (chapter.paragraphs.includes(lead)) used.add(lead)
      for (const line of paragraphs) if (chapter.paragraphs.includes(line)) used.add(line)
      return [lead, ...paragraphs].filter((line, index, all) => all.indexOf(line) === index)
    }
    const firstAnswer = set === 'collection' ? [chapter.lead] : answer(questions[0])
    const extraAnswers = questions.slice(1).map(question => ({ question, lines: answer(question) }))
    const firstLines = [
      ...(set === 'collection' ? [chapter.lead] : firstAnswer),
      ...(kind === 'career' && set === 'standalone' ? [] : chapter.paragraphs.filter(line => !used.has(line) && !(kind === 'complete' && source === 'personality' && chapter.guidance.watchFor.includes(line)))),
    ]
    if (kind === 'business' && set === 'standalone' && firstLines.length > 3) firstLines.splice(2, firstLines.length - 2, firstLines.slice(2).join(' '))
    const answeredLines = [...firstLines, ...extraAnswers.flatMap(item => item.lines)]
    const practicalOnly = (kind === 'business' && ['partner-fit', 'expansion-timing'].includes(questions[0].role))
      || (kind === 'compatibility' && ['mutual-adjustment', 'overall-fit', 'closeness-vs-routine', 'relationship-timing', 'care-expression'].includes(questions[0].role))
      || kind === 'compatibility' && questions.some(question => question.role === 'care-expression')
      || (kind === 'wellbeing' && ['pressure-response', 'relationship-need'].includes(questions.at(-1)?.role ?? ''))
    const suppressAllGuidance = kind === 'compatibility' && ['attraction', 'overall-fit'].includes(questions[0].role)
      || kind === 'compatibility' && questions[0].role === 'overall-fit'
    const suppressRepeatedRelationshipAdvice = kind === 'compatibility'
      && questions.some(question => ['care-expression', 'closeness-vs-routine', 'relationship-timing', 'mutual-adjustment'].includes(question.role))
    const suppressGuidance = kind === 'business' && set === 'standalone' && firstLines.length >= 3
      || kind === 'year' && ['annual-work', 'annual-money', 'annual-connections', 'annual-cycle-context'].includes(source)
      || kind === 'year' && questions.some(question => question.role === 'year-overview')
      || kind === 'year' && source === 'annual-plan' && questions[0].role === 'caution-months'
      || kind === 'business' && questions[0].role === 'financial-risk'
      || kind === 'business' && questions[0].role === 'business-cycle'
      || kind === 'business' && questions[0].role === 'business-caution'
      || kind === 'business' && questions[0].role === 'business-fit'
      || kind === 'business' && questions[0].role === 'offer-and-work-style'
      || kind === 'complete' && set === 'standalone' && source === 'patterns'
      || kind === 'wellbeing' && questions.some(question => question.role === 'daily-boundary')
    const guidance = kind === 'career' && set === 'standalone' || suppressGuidance || suppressAllGuidance || suppressRepeatedRelationshipAdvice
      || kind === 'wellbeing' && ['core-personality', 'distinctive-traits', 'pressure-trigger'].includes(questions[0].role)
      ? [] : chapter.showGuidance === false ? [] : [
        ...(set === 'collection' ? (!extraAnswers.some(item => item.lines.includes(chapter.tryThis)) ? ['Practical point: ' + chapter.tryThis] : []) : (!answeredLines.includes(chapter.tryThis) ? ['Practical point: ' + chapter.tryThis] : [])),
        ...(!practicalOnly ? (set === 'collection' ? (!extraAnswers.some(item => chapter.guidance.watchFor.includes(item.lines[0])) ? ['Main caution: ' + chapter.guidance.watchFor.join(' ')] : []) : (!answeredLines.some(line => chapter.guidance.watchFor.includes(line)) ? ['Main caution: ' + chapter.guidance.watchFor.join(' ')] : [])) : []),
      ]
    // Compose the full answer only after assigning each paragraph to its
    // correct question. Keep legacy reports and unlabeled source chapters intact.
    const guideFor = (q: BuyerQuestion) => set === 'standalone' ? chapter.questionGuides?.[q.id] : undefined
    const guided = (q: BuyerQuestion, lines: string[]) => {
      const copy = guideFor(q)
      if (!copy) return lines
      const [opening, ...body] = lines
      const details = [...(copy.details ?? body)]
      if (copy.example) {
        if (details.length >= 2) details[details.length - 1] += ' ' + copy.example
        else details.push(copy.example)
      }
      return [copy.lead ?? opening, ...details].filter(Boolean)
    }
    const lastGuide = guideFor(questions.at(-1)!)
    const qas = [
      `Question: ${questionTitles[questions[0].id] ?? questions[0].question}`,
      ...guided(questions[0], firstLines).map((line, index) => `${kind === 'career' && set === 'standalone' ? '' : index ? 'Answer detail: ' : 'Answer: '}${line}`),
      ...extraAnswers.flatMap(({ question, lines }) => [`Question: ${questionTitles[question.id] ?? question.question}`, ...guided(question, lines).map((line, index) => `${kind === 'career' && set === 'standalone' ? '' : index ? 'Answer detail: ' : 'Answer: '}${line}`)]),
    ]
    const replacement = [chapter.title, ...qas, ...(lastGuide?.details || lastGuide?.example ? [] : guidance)].join('\n\n')
    const original = deliveredChapter(chapter).join('\n\n')
    if (!text.includes(original)) throw new Error(`Missing delivered source: ${kind}/${source}`)
    text = text.replace(original, replacement)
  }
  return text
}
/** Preserve chapter IDs for saved links, while making the reading order buyer-led. */
export function buyerOutline(kind: BuyerOutlineKind, chapters: ReportChapter[]) {
  const byId = new Map(chapters.map(item => [item.id, item]))
  return BUYER_OUTLINES[kind].map(([id, title]) => {
    const chapter = byId.get(id)
    if (!chapter) throw new Error(`Missing purchased topic: ${kind}/${id}`)
    return { ...chapter, title }
  })
}
