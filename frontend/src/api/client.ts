// Typed calls to shoe_store's public API. Prices, stock and totals always come from the
// server; nothing the browser sends is trusted for money.

import type {
  CartLine,
  Fulfilment,
  OrderDetails,
  OrderStatus,
  PaymentMethod,
  PlacedOrder,
  ProductDetail,
  ProductList,
  ProductQuery,
  Quote,
  StoreInfo,
} from './types'

type Params = Record<string, string | number | undefined | null>

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }

  get notFound() {
    return this.status === 404
  }
}

// In the browser the API is on the same site. The build's server render runs in Node,
// so it calls the bench directly, naming the site in a header
function baseUrl() {
  return import.meta.env.SSR ? __VEYRO_API__ : ''
}

function toSearchParams(params: Params) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value))
  }
  return search
}

// Frappe returns thrown messages as a JSON list of JSON strings in _server_messages
function messageFrom(data: Record<string, any>, status: number) {
  let message = ''
  try {
    message = JSON.parse(data._server_messages || '[]')
      .map((item: string) => JSON.parse(item).message)
      .join(' ')
      .replace(/<[^>]+>/g, '')
  }
  catch {}

  if (status === 429) return 'Too many attempts. Please wait a few minutes and try again.'
  return message || 'Something went wrong. Please try again.'
}

async function call<T>(method: string, params: Params = {}, post = false): Promise<T> {
  const url = `${baseUrl()}/api/method/${method}`
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (import.meta.env.SSR) headers['X-Frappe-Site-Name'] = __VEYRO_SITE__

  let response: Response
  try {
    response = post
      ? await fetch(url, { method: 'POST', headers, body: toSearchParams(params) })
      : await fetch(`${url}?${toSearchParams(params)}`, {
          headers,
          ...(import.meta.env.SSR ? { signal: AbortSignal.timeout(8000) } : {}),
        })
  }
  catch {
    throw new ApiError('We couldn’t reach the shop. Please check your connection and try again.', 0)
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const notFound = response.status === 404 || String(data.exc_type || '') === 'DoesNotExistError'
    throw new ApiError(messageFrom(data, response.status), notFound ? 404 : response.status)
  }
  return data.message as T
}

const CATALOGUE = 'shoe_store.api.catalogue.'
const CHECKOUT = 'shoe_store.api.checkout.'

export function getStoreInfo() {
  return call<StoreInfo>(`${CATALOGUE}get_store_info`)
}

export function getProducts(query: ProductQuery = {}) {
  return call<ProductList>(`${CATALOGUE}get_products`, { ...query })
}

export function getProduct(slug: string) {
  return call<ProductDetail>(`${CATALOGUE}get_product`, { slug })
}

export function getQuote(items: CartLine[], fulfilment: Fulfilment, deliveryZone?: string) {
  return call<Quote>(`${CHECKOUT}get_quote`, {
    items: JSON.stringify(items),
    fulfilment,
    delivery_zone: deliveryZone,
  }, true)
}

export function placeOrder(items: CartLine[], fulfilment: Fulfilment, paymentMethod: PaymentMethod, details: OrderDetails) {
  return call<PlacedOrder>(`${CHECKOUT}place_order`, {
    items: JSON.stringify(items),
    fulfilment,
    payment_method: paymentMethod,
    ...details,
  }, true)
}

export function getOrderStatus(order: string, token: string) {
  return call<OrderStatus>(`${CHECKOUT}get_order_status`, { order, token })
}
