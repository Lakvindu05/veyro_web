// Privacy-friendly analytics: events go to shoe_store's tracking API and are
// stored as Website Event Logs. No cookies are set; the session ID lives only
// as long as the browser tab.

import type { RouteLocationNormalized } from 'vue-router'

const ENDPOINT = '/api/method/shoe_store.api.analytics.track'
const SESSION_KEY = 'veyro-analytics-session'

type EventType = 'Page View' | 'Product View' | 'Add to Cart' | 'Checkout Started' | 'Order Placed'

function isTrackingAllowed() {
  if (import.meta.env.SSR || import.meta.env.DEV) return false

  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  if (nav.doNotTrack === '1' || nav.globalPrivacyControl) return false

  // Frappe sets user_id for logged-in users; staff visits shouldn't count
  const userId = document.cookie.match(/(?:^|;\s*)user_id=([^;]*)/)?.[1]
  if (userId && decodeURIComponent(userId) !== 'Guest') return false

  return true
}

// crypto.randomUUID only exists on secure pages (HTTPS or localhost), so a site
// served over plain HTTP got no session at all; getRandomValues works everywhere
function newSessionId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
}

// Returns the tab's session ID, and whether it was created just now
function getSession(): { id: string, isNew: boolean } {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY)
    if (existing) return { id: existing, isNew: false }

    const id = newSessionId()
    sessionStorage.setItem(SESSION_KEY, id)
    return { id, isNew: true }
  }
  catch {
    // Storage blocked: still count the view, without a session
    return { id: '', isNew: false }
  }
}

function send(eventType: EventType, data: Record<string, string | undefined>) {
  if (!isTrackingAllowed()) return

  const body = new URLSearchParams({ event_type: eventType })
  for (const [key, value] of Object.entries(data)) {
    if (value) body.set(key, value)
  }

  // sendBeacon survives the visitor leaving the page; fetch is the fallback
  if (!navigator.sendBeacon?.(ENDPOINT, body)) {
    fetch(ENDPOINT, { method: 'POST', body, keepalive: true }).catch(() => {})
  }
}

function sendOnPage(eventType: EventType, target?: string) {
  send(eventType, { path: window.location.pathname, target, session_id: getSession().id || undefined })
}

export function trackPageView(to: RouteLocationNormalized) {
  const session = getSession()
  const query = new URLSearchParams(window.location.search)

  send('Page View', {
    path: to.path,
    session_id: session.id || undefined,
    is_entry: session.isNew ? '1' : undefined,
    // Where the visitor came from only matters on the first page of the visit
    ...(session.isNew
      ? {
          referrer: document.referrer,
          source: query.get('utm_source') ?? undefined,
          medium: query.get('utm_medium') ?? undefined,
          campaign: query.get('utm_campaign') ?? undefined,
        }
      : {}),
    time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  })
}

// Each product counted once per page load: switching colours isn't a new view
const viewed = new Set<string>()

/** A visitor opened a product page (target: the product's slug). */
export function trackProductView(slug: string) {
  if (viewed.has(slug)) return
  viewed.add(slug)
  sendOnPage('Product View', slug)
}

/** A pair went into the cart (target: the variant's SKU). */
export function trackAddToCart(sku: string) {
  sendOnPage('Add to Cart', sku)
}

let checkoutStarted = false

/** The checkout page opened with something in the cart; once per page load. */
export function trackCheckoutStarted() {
  if (checkoutStarted) return
  checkoutStarted = true
  sendOnPage('Checkout Started')
}

/** An order was saved and the customer is on their way to pay (target: the order name). */
export function trackOrderPlaced(order: string) {
  sendOnPage('Order Placed', order)
}
