import { useStorePrice } from './useStorePrice.ts'
import { useEffect, useRef, useState } from 'react'
import type { OrderInput } from '../../../server/payments/input.ts'
import { useLocale } from '../../i18n/index.ts'
import { recordJourney } from '../../utils/journey-events.ts'
import { formatUSD } from '../../report/pricing.ts'

import { isSandboxHost, isPurchaseHost } from '../../utils/purchase-client.ts'
import { rememberOrder, validOrderId } from '../../utils/order-access.ts'
export { PURCHASES_KEY } from '../../utils/purchase-client.ts'
export const TEST_ACCESS_KEY = 'fate-sandbox-access-v1'
export default function SandboxCheckout({ order }: { order: OrderInput }) {
  const { t, locale } = useLocale()
  const priceCents = useStorePrice(order.kind)
  const [recipientName, setRecipientName] = useState('')
  const [busy, setBusy] = useState(false), [message, setMessage] = useState('')
  const [access, setAccess] = useState(() => { try { return sessionStorage.getItem(TEST_ACCESS_KEY) ?? '' } catch { return '' } })
  const [mode, setMode] = useState<'test' | 'live' | 'checking' | 'unavailable' | 'closed'>(() => isSandboxHost(window.location.hostname) ? 'test' : isPurchaseHost(window.location.hostname) ? 'checking' : 'closed')
  const [availabilityAttempt, setAvailabilityAttempt] = useState(0)
  const [contactRecordsReady, setContactRecordsReady] = useState(false)
  const [marketingConsent, setMarketingConsent] = useState(false)
  const [remember, setRemember] = useState(false)
  const activeRequest = useRef<AbortController | null>(null)
  useEffect(() => {
    if (!isPurchaseHost(window.location.hostname)) return
    const controller = new AbortController()
    const sandbox = isSandboxHost(window.location.hostname)
    const timeout = setTimeout(() => {
      controller.abort()
      if (!sandbox) setMode('unavailable')
    }, 15000)
    void fetch('/api/payments?action=availability', { signal: controller.signal, cache: 'no-store' }).then(r => {
      if (!r.ok) throw new Error('Availability request failed')
      return r.json()
    }).then(value => {
      if (controller.signal.aborted) return
      if (value?.available === true && value.mode === 'live') setMode('live')
      else if (!sandbox) setMode(value?.available === false && value.mode === 'closed' ? 'closed' : 'unavailable')
      setContactRecordsReady(value?.customerRecordsReady === true)
    }).catch(() => {
      if (!controller.signal.aborted && !sandbox) setMode('unavailable')
    }).finally(() => clearTimeout(timeout))
    return () => { clearTimeout(timeout); controller.abort() }
  }, [availabilityAttempt])
  useEffect(() => () => { activeRequest.current?.abort(); activeRequest.current = null }, [])
  async function checkout() {
    if (activeRequest.current || (mode !== 'test' && mode !== 'live')) return
    const controller = new AbortController(); activeRequest.current = controller
    const timeout = setTimeout(() => controller.abort(), 45000)
    setBusy(true); setMessage('')
    try {
      if (mode === 'test') sessionStorage.setItem(TEST_ACCESS_KEY, access)
      // A retry of the same input reuses its order/session, including after a network error.
      const customerTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone
      const draft = JSON.stringify({ ...order, ...(['year', 'bundle'].includes(order.kind) ? { customerTimezone } : {}), ...(contactRecordsReady ? { marketingConsent } : {}), ...(recipientName.trim() ? { recipientName: recipientName.trim() } : {}) }), previous = JSON.parse(sessionStorage.getItem('fate-sandbox-attempt') ?? 'null')
      const key = previous?.draft === draft && previous?.priceCents === priceCents ? previous.key : crypto.randomUUID()
      sessionStorage.setItem('fate-sandbox-attempt', JSON.stringify({ draft, key, priceCents }))
      const response = await fetch('/api/payments?action=checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...(mode === 'test' ? { 'X-Fate-Test-Token': access } : {}), 'Idempotency-Key': key, ...(mode === 'live' ? { 'X-Fate-Quoted-Price-Cents': String(priceCents) } : {}) },
        body: draft, signal: controller.signal,
      })
      const result = await response.json()
      if (controller.signal.aborted) return
      if (response.status === 422 && result.error === 'report_verification_required') {
        setMessage(locale === 'ko'
          ? '입력한 출생정보로 리포트를 검증하지 못했어요. 출생지와 시간을 확인해 주세요. 결제는 시작되지 않았어요.'
          : 'We could not verify your report with these birth details. Check the birthplace and time. Checkout has not started.')
        return
      }
      if (response.status === 409 && result.error === 'checkout_price_changed') {
        setMessage(locale === 'ko' ? '가격이 변경됐어요. 표시된 가격을 확인하고 다시 눌러 주세요. 결제는 시작되지 않았어요.' : 'The price changed. Please check the displayed price and try again. You have not been charged.')
        return
      }
      if (!response.ok || result.mode !== mode || !validOrderId(result.orderId ?? '') || !/^[A-Za-z0-9_-]{43}$/.test(result.accessToken ?? '') || !/^https:\/\/checkout\.stripe\.com\//.test(result.checkoutUrl ?? '')) throw new Error('Checkout unavailable')
      rememberOrder(result.orderId, { accessToken: result.accessToken, kind: order.kind }, remember)
      recordJourney('checkout_started', order.kind)
      window.location.assign(result.checkoutUrl)
    } catch {
      if (activeRequest.current === controller) { setMessage(t('sandbox.error')); setBusy(false) }
    } finally { clearTimeout(timeout); if (activeRequest.current === controller) { activeRequest.current = null; setBusy(false) } }
  }
  if (mode === 'checking') return <p role="status">{t('purchase.availability.checking')}</p>
  if (mode === 'unavailable' || mode === 'closed' && isPurchaseHost(window.location.hostname)) {
    return <div><p role="status">{t('purchase.availability.unavailable')}</p><button type="button" onClick={() => {
      setMode('checking')
      setAvailabilityAttempt(attempt => attempt + 1)
    }}>{t('purchase.availability.retry')}</button></div>
  }
  if (mode === 'closed') return <p role="status">{t('buyer.checkout.pending')}</p>
  return <section className="fate-personal-delivery fate-checkout-form" aria-label={t(mode === 'test' ? 'sandbox.title' : 'purchase.live.title')}>
    <h3>{t(mode === 'test' ? 'sandbox.title' : 'purchase.live.title')} · {formatUSD(priceCents)}</h3>
    <p>{t(mode === 'test' ? 'sandbox.note' : 'purchase.live.note')}</p><p>{t(mode === 'test' ? 'sandbox.data' : 'purchase.live.data')}</p>
    <label>{t('letter.name.label')}<input type="text" autoComplete="given-name" maxLength={40} value={recipientName} disabled={busy} onChange={event => setRecipientName(event.target.value)} aria-describedby="letter-name-note" /></label>
    <p id="letter-name-note">{t('letter.name.note')}</p>
    <>
      {mode === 'test' && <><p id="checkout-access-help" className="fate-checkout-access-note">{t('purchase.testNote')}</p>
        <label>{t('sandbox.access')}<input type="password" autoComplete="off" value={access} onChange={event => setAccess(event.target.value)} /></label></>}
      {contactRecordsReady && <label lang="en"><input type="checkbox" checked={marketingConsent} onChange={e => setMarketingConsent(e.target.checked)} disabled={busy} />{t('purchase.marketingConsent')}</label>}
      <label><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} disabled={busy} />{t('purchase.recovery.remember')}</label>
      <p>{t('purchase.recovery.private')}</p>{contactRecordsReady && <p>{t('purchase.contactData')}</p>}<p><a href="/purchases/">{t('purchase.live.terms')}</a></p>
      <button type="button" className="fate-complete-primary" onClick={checkout} disabled={busy || (mode === 'test' && access.length < 32)} aria-describedby={mode === 'test' ? 'checkout-access-help' : undefined}>{t(busy ? 'sandbox.opening' : mode === 'test' ? 'sandbox.buy' : 'purchase.live.continue')}</button>
    </>
    {message && <p role="alert">{message}</p>}
  </section>
}
