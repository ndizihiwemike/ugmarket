'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/product/ProductCard'
import { Product } from '@/types'
import BottomNav from '@/components/layout/BottomNav'
import { Heart } from 'lucide-react'

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFavorites()
  }, [])

  const fetchFavorites = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return

    const { data, error } = await supabase
      .from('favorites')
      .select(`
        *,
        product:products(*)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) console.error(error)
    else setFavorites(data || [])

    setLoading(false)
  }

  const removeFavorite = async (productId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase
      .from('favorites')
      .delete()
      .eq('user_id', user.id)
      .eq('product_id', productId)

    setFavorites(prev => prev.filter(f => f.product_id !== productId))
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white p-5 sticky top-0 z-50 border-b">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Heart className="text-red-500" /> My Favorites
        </h1>
      </div>

      <div className="p-4">
        {loading ? (
          <p className="text-center py-12">Loading your favorites...</p>
        ) : favorites.length === 0 ? (
          <div className="text-center py-20">
            <Heart size={80} className="mx-auto text-gray-300 mb-6" />
            <h3 className="text-2xl font-semibold mb-3">No favorites yet</h3>
            <p className="text-gray-500">Start saving products you like ❤️</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {favorites.map((fav) => (
              <div key={fav.id} className="relative">
                <ProductCard 
                  product={fav.product} 
                  onFavorite={() => removeFavorite(fav.product_id)}
                />
                <button
                  onClick={() => removeFavorite(fav.product_id)}
                  className="absolute top-4 right-4 bg-white p-2 rounded-full shadow text-red-500"
                >
                  <Heart size={20} fill="currentColor" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}