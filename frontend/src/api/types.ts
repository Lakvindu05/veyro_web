// Shapes returned by shoe_store's public API (see the shoe store build contract).
// Prices are numbers in LKR; image URLs are Frappe file URLs (/files/...) or null.

export interface Colour {
  name: string
  hex: string | null
}

export interface ProductCard {
  name: string
  slug: string
  title: string
  category: string | null
  gender: string | null
  price: number
  compare_at_price: number | null
  discount_percent: number | null
  image: string | null
  hover_image: string | null
  colours: Colour[]
  in_stock: boolean
  is_new: boolean
  is_featured: boolean
}

export interface Category {
  name: string
  label: string
  slug: string
  image: string | null
  description: string | null
  show_on_home?: boolean
}

export interface DeliveryZone {
  name: string
  label: string
  charge: number
  estimated_days: string | null
  // When set, the customer's district must be one of these
  districts?: string[]
}

export interface PickupLocation {
  name: string
  label: string
  address: string | null
  phone: string | null
  opening_hours: string | null
}

export type PaymentMethod = 'Koko' | 'Mintpay'
export type Fulfilment = 'Delivery' | 'Pickup'

export interface StoreInfo {
  store_name: string
  currency: string
  instalments: number
  categories: Category[]
  delivery_zones: DeliveryZone[]
  pickup_locations: PickupLocation[]
  payment_methods: PaymentMethod[]
  free_delivery_over: number
}

export type SortOption = 'featured' | 'newest' | 'price_asc' | 'price_desc'

export interface ProductQuery {
  category?: string
  gender?: string
  colour?: string
  size?: string
  min_price?: number
  max_price?: number
  q?: string
  featured?: 0 | 1
  new_arrivals?: 0 | 1
  sort?: SortOption
  page?: number
  page_length?: number
}

export interface Facets {
  colours: (Colour & { count: number })[]
  sizes: string[]
  genders: string[]
  price_min: number
  price_max: number
}

export interface ProductList {
  items: ProductCard[]
  total: number
  page: number
  page_length: number
  facets: Facets
}

export interface ProductImage {
  url: string
  colour: string | null
  alt: string | null
}

export interface SizeChartRow {
  size: string
  eu: string | null
  uk: string | null
  us: string | null
  cm: number | null
}

export interface Variant {
  sku: string
  colour: string | null
  size: string
  price: number
  // 0..10: the API caps it so exact stock levels aren't public
  available: number
  in_stock: boolean
}

export interface ProductDetail extends ProductCard {
  short_description: string | null
  description: string | null
  images: ProductImage[]
  specs: { label: string, value: string }[]
  size_chart: { name: string, audience: string, notes?: string | null, rows: SizeChartRow[] } | null
  variants: Variant[]
  seo_title: string | null
  seo_description: string | null
  related: ProductCard[]
}

export interface Slugs {
  products: string[]
  categories: string[]
}

export interface CartLine {
  sku: string
  qty: number
}

export interface QuoteLine {
  sku: string
  product: string
  slug: string
  title: string
  colour: string | null
  size: string
  qty: number
  rate: number
  amount: number
  image: string | null
  available: number
}

export interface Quote {
  lines: QuoteLine[]
  subtotal: number
  delivery_charge: number
  grand_total: number
  instalment_amount: number
  errors: string[]
}

export interface OrderDetails {
  first_name: string
  last_name: string
  email: string
  phone: string
  delivery_zone?: string
  address_line1?: string
  address_line2?: string
  city?: string
  district?: string
  postal_code?: string
  pickup_location?: string
  notes?: string
}

export interface PlacedOrder {
  order: string
  token: string
  redirect_url: string
}

export type OrderStatusValue = 'Pending Payment' | 'Paid' | 'Processing' | 'Shipped' | 'Ready for Pickup' | 'Completed' | 'Cancelled'
export type PaymentStatus = 'Unpaid' | 'Pending' | 'Paid' | 'Failed' | 'Refunded'

export interface OrderStatus {
  order: string
  status: OrderStatusValue
  payment_status: PaymentStatus
  payment_method: PaymentMethod
  fulfilment: Fulfilment
  subtotal?: number
  delivery_charge?: number
  grand_total: number
  items: { title: string, colour: string | null, size: string, qty: number, amount: number, image: string | null }[]
  created: string
}
