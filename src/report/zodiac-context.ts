import { calculateSunSign, ZODIAC_SYMBOLS } from '@orrery/core/natal'
import type { SajuResult, ZodiacSign } from '@orrery/core/types'
import { STEMS } from './reading.ts'
import { PERSONAL_PROFILES } from './reading-profiles.ts'

const WESTERN_THEMES: Record<ZodiacSign, string> = {
  Aries: 'initiative and direct action',
  Taurus: 'steadiness and practical values',
  Gemini: 'curiosity and communication',
  Cancer: 'care and a sense of belonging',
  Leo: 'creative expression and visibility',
  Virgo: 'careful observation and useful detail',
  Libra: 'fairness and partnership',
  Scorpio: 'depth and privacy',
  Sagittarius: 'exploration and learning',
  Capricorn: 'structure and responsibility',
  Aquarius: 'independent ideas and community',
  Pisces: 'imagination and empathy',
}

function subjectLine(result: SajuResult, label: string): string {
  const sun = calculateSunSign(result.input)
  const dayStem = result.pillars[1].pillar.stem
  const saju = `${STEMS[dayStem]?.name ?? 'Saju Day Master'}, associated here with ${PERSONAL_PROFILES[dayStem]?.focus ?? 'your personal style'}`
  if (sun.timeSensitive) {
    const choices = sun.possibleSigns.map(sign => `${ZODIAC_SYMBOLS[sign]} ${sign}`).join(' or ')
    return `${label}: your birth date falls on a Sun-sign boundary. Without a birth time, the Sun may be ${choices}; this report does not guess which one. Your Saju Day Master is ${saju}.`
  }
  const sign = sun.sign ?? sun.possibleSigns[0]
  return `${label}: your Western Sun sign is ${ZODIAC_SYMBOLS[sign]} ${sign}, traditionally associated with ${WESTERN_THEMES[sign]}. Your Saju Day Master is ${saju}.`
}

/** A brief, clearly separated Western astrology note that leaves the report's Saju basis intact. */
export function zodiacContext(first: SajuResult, focus: string, second?: SajuResult): string {
  const people = [subjectLine(first, 'You'), ...(second ? [subjectLine(second, 'Your partner')] : [])]
  const ending = second
    ? 'These are separate traditions. This relationship reading compares both Saju charts; Sun signs alone do not determine compatibility.'
    : `These are separate traditions. Use the Sun sign as a second reflection lens; this report answers its ${focus} questions through your Saju chart.`
  return ['Your Western Zodiac', ...people, ending].join('\n\n')
}
