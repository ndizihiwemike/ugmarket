'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/product/ProductCard'
import { Product } from '@/types'
import { Search, MapPin } from 'lucide-react'
import BottomNav from '@/components/layout/BottomNav'

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) console.error(error)
    else setProducts(data || [])
    
    setLoading(false)
  }

  const toggleFavorite = (productId: string) => {
    // TODO: Add to favorites logic
    alert("Added to wishlist! ❤️")
  }

  return (
    <div className="min-h-screen pb-20 bg-gray-50">
      {/* Header */}
      <div className="bg-green-600 text-white sticky top-0 z-50">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">UgMarket</h1>
            <div className="flex items-center gap-2">
              <MapPin size={20} />
              <span className="font-medium">Kampala</span>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-4 pb-4">
          <div className="relative">
            <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search phones, clothes, electronics..."
              className="w-full bg-white text-black pl-12 py-4 rounded-2xl focus:outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="px-4 pt-6">
        {/* Categories */}
        <div className="mb-8">
          <h2 className="font-semibold text-lg mb-4">Categories</h2>
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
            {['Phones', 'Fashion', 'Electronics', 'Agro', 'Home', 'Vehicles'].map((cat, i) => (
              <div key={i} className="bg-white rounded-2xl px-6 py-4 shadow-sm flex-shrink-0 snap-center text-center border border-gray-100">
                <div className="text-3xl mb-1">{['📱','👕','💻','🌾','🏠','🏍️'][i]}</div>
                <p className="text-sm font-medium">{cat}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Trending / Latest Products */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-semibold text-xl">Latest in Kampala</h2>
          <button className="text-green-600 text-sm font-medium">See all</button>
        </div>

        {loading ? (
          <p className="text-center py-12">Loading products...</p>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {products.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}

        {products.length === 0 && !loading && (
          <p className="text-center py-12 text-gray-500">No approved products yet.</p>
        )}
      </div>

      <BottomNav />
    </div>
  )
}