import { useEffect, useRef } from 'react'
import { peekCheckoutIntent, clearCheckoutIntent, type CheckoutIntent } from '@/lib/checkoutIntent'

// Resumes a purchase that was started before the visitor authenticated. A
// detail page (cata/curso/plan) calls this; once the user is present and the
// item has loaded, if there's a stored intent for *this exact item*, the
// checkout the CTA would have run is fired automatically — so returning from
// Google (or login/register) drops the user straight back into paying instead
// of an inert page.
//
// Guards:
// - fires at most once per mount (firedRef), so a re-render can't double-charge
// - only clears the intent when it matches, so an intent meant for another item
//   survives to be picked up by the right page
export function useResumeCheckout(
  match: { kind: CheckoutIntent['kind']; id: string | undefined },
  ready: boolean,
  resume: (intent: CheckoutIntent) => void,
) {
  const firedRef = useRef(false)
  useEffect(() => {
    if (firedRef.current || !ready || !match.id) return
    const intent = peekCheckoutIntent()
    if (!intent || intent.kind !== match.kind || intent.id !== match.id) return
    firedRef.current = true
    clearCheckoutIntent()
    resume(intent)
  }, [ready, match.id, match.kind, resume])
}
