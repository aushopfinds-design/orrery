import { calculateSaju } from '../../packages/core/src/saju.ts'
import { summarizeCalculationVerification, type IndependentPillarAudit } from '../../src/report/independent-personalization.ts'
import { gunzipSync } from 'node:zlib'
import { readFile } from 'node:fs/promises'
import type { BirthInput, SajuResult } from '../../packages/core/src/types.ts'
import { auditCustomerBirth } from '../../src/report/independent-personalization.ts'

/** Runs only in the server runtime. Failures and slow responses preserve the existing Orrery reading. */
let engineModule: Promise<{ calculateSaju: (request: unknown) => unknown }> | undefined
function independentEngine() {
  engineModule ??= readFile(new URL('../vendor/oh-my-saju.js.gz', import.meta.url)).then(gunzipSync).then(bytes =>
    import(`data:text/javascript;base64,${bytes.toString('base64')}`),
  )
  return engineModule
}

export async function auditBirthInput(input: BirthInput, existing: SajuResult) {
  try {
    const engine = await independentEngine()
    return await auditCustomerBirth(input, existing, engine.calculateSaju)
  } catch {
    return undefined
  }
}


export async function verifiedReportChart(input: BirthInput) {
  const original = calculateSaju(input)
  const audit = await auditBirthInput(input, original)
  const verification = summarizeCalculationVerification(audit, Boolean(input.unknownTime))
  if (input.unknownTime || verification.status === 'verified' || !audit ||
      !(['year', 'month', 'day'] as const).every(key => verification.matchedPillars.includes(key))) {
    return { chart: original, audit, verification }
  }

  const withoutHour = calculateSaju({ ...input, unknownTime: true })
  // An hour omission must never move the verified date or month at a boundary.
  if (![1, 2, 3].every(index => withoutHour.pillars[index].pillar.ganzi === original.pillars[index].pillar.ganzi)) {
    return { chart: original, audit, verification }
  }
  const auditWithoutHour: IndependentPillarAudit = {
    current: [...audit.current.slice(0, 3), null],
    independent: [...audit.independent.slice(0, 3), null],
  }
  return {
    chart: { ...withoutHour, daewoon: [] },
    audit: auditWithoutHour,
    verification: summarizeCalculationVerification(auditWithoutHour, true),
  }
}
