import { useEffect, useState } from 'react'
import type { PricedReportKind } from '../../report/pricing.ts'
import { currentStorePrice, FORECAST_EVENT_START, FORECAST_EVENT_END } from '../../report/forecast-event.ts'

export function useStorePrice(kind: PricedReportKind) {
  const [now, setNow] = useState(Date.now)
  const live = typeof window !== 'undefined' && window.location.hostname === 'thefatekey.com'
  useEffect(() => {
    if (!live || kind !== 'year') return
    const sync = () => setNow(Date.now())
    const timers = [FORECAST_EVENT_START, FORECAST_EVENT_END].map(time => time - Date.now())
      .filter(delay => delay >= 0 && delay < 2_147_483_647).map(delay => setTimeout(sync, delay + 10))
    window.addEventListener('focus', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('focus', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [kind, live])
  return currentStorePrice(kind, live, now)
}
