'use client'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, MapPin } from 'lucide-react'
import { Product } from '@/types'

interface ProductCardProps {
  product: Product
  onFavorite?: (productId: string) => void
}

export default function ProductCard({ product, onFavorite }: ProductCardProps) {
  const mainImage = product.images?.[0] || '/placeholder.jpg'

  return (
    <Link href={`/product/${product.id}`} className="block group">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300">
        {/* Image */}
        <div className="relative h-48 bg-gray-100">
          <Image
            src={mainImage}
            alt={product.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
          
          {/* Condition Badge */}
          <div className="absolute top-3 left-3 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
            {product.condition?.toUpperCase()}
          </div>

          {/* Favorite Button */}
          {/* Favorite Button */}
            <button
            onClick={(e) => {
                e.preventDefault()
                onFavorite?.(product.id)
            }}
            className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full shadow hover:bg-white transition-colors"
            >
            <Heart 
                size={18} 
                className={favorites?.includes(product.id) ? "text-red-500 fill-red-500" : "text-gray-600"} 
            />
            </button>
        </div>

        {/* Details */}
        <div className="p-4">
          <h3 className="font-semibold text-lg line-clamp-2 min-h-[52px]">
            {product.title}
          </h3>

          <div className="mt-2 flex items-center justify-between">
            <p className="text-2xl font-bold text-green-600">
              UGX {product.price.toLocaleString()}
            </p>
          </div>

          <div className="flex items-center gap-1 text-sm text-gray-500 mt-3">
            <MapPin size={16} />
            <span>{product.district || product.location}</span>
          </div>

          <div className="text-xs text-gray-500 mt-1">
            {product.category}
          </div>
        </div>
      </div>
    </Link>
  )
}