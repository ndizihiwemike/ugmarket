export type UserRole = 'buyer' | 'seller' | 'admin'

export type Product = {
  id: string
  title: string
  price: number
  description: string
  images: string[]
  condition: 'new' | 'used'
  stock: number
  location: string
  district: string
  category: string
  seller_id: string
  created_at: string
}

export type Profile = {
  id: string
  full_name: string
  role: UserRole
  phone: string
  avatar_url?: string
  district?: string
}

export type Favorite = {
  id: string
  product_id: string
  user_id: string
  created_at: string
  product?: Product
}