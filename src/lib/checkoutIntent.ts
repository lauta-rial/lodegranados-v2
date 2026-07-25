// A purchase the visitor started before they had a session. The checkout gate
// (CheckoutModal) offers Google / login / register, all of which navigate away
// — Google leaves the origin entirely for an OAuth round trip, login/register
// change routes — so the "I was about to buy this" fact has to survive the trip
// and be picked up when the now-authenticated user lands back on the same
// detail page. Without this, they return logged in but the checkout never
// resumes: the modal is gone and they have to find and click the CTA again.
//
// sessionStorage (not local): the intent is meaningful only within this tab's
// current visit, and must not leak into an unrelated later session.

const KEY = 'ldg_checkout_intent'

export type CheckoutIntent = {
  kind: 'cata' | 'curso' | 'plan'
  id: string
  // Only catas carry a quantity; preserved so a 3-ticket selection isn't
  // silently reset to 1 after the auth round trip.
  spots?: number
}

export function saveCheckoutIntent(intent: CheckoutIntent) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(intent))
  } catch {
    // storage disabled — resume simply won't happen, checkout still works.
  }
}

// Read without clearing. The resume hook peeks first and only clears once it
// has confirmed the intent matches the page it's on, so an intent for a
// different item can't be swallowed by the wrong page.
export function peekCheckoutIntent(): CheckoutIntent | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as CheckoutIntent) : null
  } catch {
    return null
  }
}

export function clearCheckoutIntent() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* no-op */
  }
}
