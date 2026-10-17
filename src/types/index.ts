export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  is_active: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  specifications: Record<string, string>
  category_id: string | null
  price: number
  sale_price: number | null
  sku: string | null
  stock: number
  low_stock_threshold: number
  images: string[]
  colors: string[]
  sizes: string[]
  rating: number
  review_count: number
  is_featured: boolean
  is_trending: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ProductReview {
  id: string
  product_id: string
  user_id: string
  rating: number
  title: string | null
  comment: string | null
  is_approved: boolean
  created_at: string
  profiles?: { full_name: string | null } | null
}

export interface Coupon {
  id: string
  code: string
  description: string | null
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  min_order_amount: number
  max_uses: number | null
  used_count: number
  expires_at: string | null
  is_active: boolean
}

export interface StoreSettings {
  id: string
  hero_title: string
  hero_subtitle: string
  hero_image_url: string | null
  hero_badge: string
  promo_banner: string | null
  promo_banner_active: boolean
  contact_email: string
  contact_phone: string
  contact_address: string
  facebook_url: string | null
  instagram_url: string | null
  twitter_url: string | null
  youtube_url: string | null
  free_shipping_threshold: number
  default_shipping_cost: number
  flash_deal_ends_at: string | null
}

export interface PaymentSettings {
  id: string
  method: 'cod' | 'bank_transfer' | 'easypaisa' | 'jazzcash'
  is_active: boolean
  account_title: string | null
  account_number: string | null
  bank_name: string | null
  instructions: string | null
}

export type OrderStatus =
  | 'pending'
  | 'payment_verification_pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'refunded'

export type PaymentMethod = 'cod' | 'bank_transfer' | 'easypaisa' | 'jazzcash'

export interface OrderItem {
  product_id: string
  name: string
  slug: string
  image: string
  price: number
  quantity: number
  color?: string
  size?: string
}

export interface Order {
  id: string
  order_number: string
  user_id: string | null
  customer_name: string
  customer_email: string
  customer_phone: string
  delivery_address: {
    address: string
    city: string
    province: string
    postal_code: string
  }
  items: OrderItem[]
  subtotal: number
  shipping_cost: number
  discount: number
  total: number
  payment_method: PaymentMethod
  status: OrderStatus
  coupon_code: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface PaymentReceipt {
  id: string
  order_id: string
  user_id: string
  file_url: string
  file_name: string | null
  is_verified: boolean
  verified_by: string | null
  verified_at: string | null
  created_at: string
}

export interface UserProfile {
  id: string
  user_id: string
  full_name: string | null
  phone: string | null
  addresses: Address[]
  is_disabled: boolean
  created_at: string
  updated_at: string
}

export interface Address {
  label: string
  full_name: string
  phone: string
  address: string
  city: string
  province: string
  postal_code: string
  is_default: boolean
}

export interface CartItem {
  product_id: string
  name: string
  slug: string
  image: string
  price: number
  quantity: number
  color?: string
  size?: string
  max_stock: number
}
