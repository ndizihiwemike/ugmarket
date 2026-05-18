'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Product } from '@/types'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { MapPin, Phone, MessageCircle, Heart, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import BottomNav from '@/components/layout/BottomNav'

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [product, setProduct] = useState<Product | null>(null)
  const [seller, setSeller] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  useEffect(() => {
    fetchProduct()
  }, [params.id])

  const fetchProduct = async () => {
    setLoading(true)

    const { data: productData, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', params.id)
      .single()

    if (error || !productData) {
      alert("Product not found")
      router.push('/')
      return
    }

    setProduct(productData)

    // Fetch seller profile
    const { data: sellerData } = await supabase
      .from('profiles')
      .select('full_name, phone, avatar_url, district')
      .eq('id', productData.seller_id)
      .single()

    setSeller(sellerData)
    setLoading(false)

    // Increment view count
    await supabase
      .from('products')
      .update({ views: (productData.views || 0) + 1 })
      .eq('id', params.id)
  }

  const handleContactSeller = () => {
    if (!seller?.phone) return
    const message = `Hello, I'm interested in your ${product?.title} on UgMarket.`
    window.open(`https://wa.me/256${seller.phone.replace(/^0/, '')}?text=${encodeURIComponent(message)}`, '_blank')
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading product...</div>
  }

  if (!product) return null

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white sticky top-0 z-50 border-b">
        <div className="flex items-center gap-4 p-4">
          <button onClick={() => router.back()} className="p-2">
            <ArrowLeft size={24} />
          </button>
          <h1 className="font-semibold text-xl">Product Details</h1>
        </div>
      </div>

      {/* Image Carousel */}
      <div className="relative bg-black">
        <div className="relative h-[380px]">
          <Image
            src={product.images?.[currentImageIndex] || '/placeholder.jpg'}
            alt={product.title}
            fill
            className="object-contain"
          />
        </div>

        {/* Image Indicators */}
        {product.images && product.images.length > 1 && (
          <div className="flex justify-center gap-2 absolute bottom-4 left-0 right-0">
            {product.images.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentImageIndex ? 'bg-green-600 scale-125' : 'bg-white/60'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="p-5 space-y-6">
        {/* Price & Title */}
        <div>
          <p className="text-4xl font-bold text-green-600">
            UGX {product.price.toLocaleString()}
          </p>
          <h1 className="text-2xl font-semibold mt-3 leading-tight">{product.title}</h1>
          
          <div className="flex gap-3 mt-4">
            <span className={`px-4 py-1 rounded-full text-sm font-medium ${
              product.condition === 'new' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
            }`}>
              {product.condition?.toUpperCase()}
            </span>
            <span className="px-4 py-1 bg-gray-100 rounded-full text-sm">
              {product.stock} in stock
            </span>
          </div>
        </div>

        {/* Location */}
        <div className="flex items-center gap-3 text-gray-600">
          <MapPin size={22} />
          <div>
            <p className="font-medium">{product.district}</p>
            <p className="text-sm">{product.location}</p>
          </div>
        </div>

        {/* Description */}
        <div>
          <h3 className="font-semibold mb-3">Description</h3>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">
            {product.description || "No description provided."}
          </p>
        </div>

        {/* Seller Info */}
        <div className="bg-white border rounded-2xl p-5">
          <h3 className="font-semibold mb-4">Seller Information</h3>
          
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gray-200 rounded-full flex items-center justify-center text-2xl">
              👤
            </div>
            <div className="flex-1">
              <p className="font-semibold">{seller?.full_name || 'Seller'}</p>
              <p className="text-sm text-gray-500">{seller?.district}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <button
              onClick={handleContactSeller}
              className="bg-green-600 text-white py-4 rounded-2xl flex items-center justify-center gap-3 font-medium active:scale-95 transition-transform"
            >
              <MessageCircle size={24} />
              Chat on WhatsApp
            </button>

            <a
              href={`tel:+256${seller?.phone?.replace(/^0/, '')}`}
              className="border border-gray-300 py-4 rounded-2xl flex items-center justify-center gap-3 font-medium"
            >
              <Phone size={24} />
              Call Seller
            </a>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}