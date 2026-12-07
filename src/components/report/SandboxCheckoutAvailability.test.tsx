// @vitest-environment jsdom
// @vitest-environment-options {"url":"https://thefatekey.com"}
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import SandboxCheckout from './SandboxCheckout.tsx'

it('does not say checkout is closed while live availability is pending and allows recovery after a failure', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const element = document.createElement('div')
  document.body.append(element)
  const root = createRoot(element)
  let rejectStatus: (error: Error) => void = () => {}
  const check = vi.fn()
    .mockImplementationOnce(() => new Promise<Response>((_, reject) => { rejectStatus = reject }))
    .mockResolvedValueOnce(Response.json({ available: true, mode: 'live' }))
  vi.stubGlobal('fetch', check)
  try {
    await act(async () => { root.render(<SandboxCheckout order={{ kind: 'complete', first: { year: 1992, month: 8, day: 17, hour: 0, minute: 0, unknownTime: true, gender: 'M', timezone: 'Australia/Sydney', latitude: -33.8688, longitude: 151.2093 } }} />) })
    expect(element.textContent).toContain('Checking secure checkout')
    expect(element.textContent).not.toContain('Purchases are not open')
    expect(element.textContent).not.toContain('Continue to Stripe')
    await act(async () => { rejectStatus(new Error('Temporary network error')) })
    expect(element.textContent).toContain('Secure checkout is unavailable')
    await act(async () => { element.querySelector('button')!.click() })
    expect(element.textContent).toContain('Continue to Stripe')
    expect(check.mock.calls.map(call => call[0])).toEqual(['/api/payments?action=availability', '/api/payments?action=availability'])
  } finally {
    await act(async () => root.unmount())
    vi.unstubAllGlobals()
    element.remove()
  }
})
