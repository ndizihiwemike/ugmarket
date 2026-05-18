'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/product/ProductCard'
import { Product } from '@/types'
import { Search, Filter, X } from 'lucide-react'
import BottomNav from '@/components/layout/BottomNav'

export default function SearchPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    condition: '',
    district: '',
    category: ''
  })
  const [showFilters, setShowFilters] = useState(false)

  const districts = ['Kampala', 'Wakiso', 'Mukono', 'Mbarara', 'Gulu', 'Jinja', 'All']
  const categories = [
    'All', 'Phones & Accessories', 'Fashion & Clothing', 'Electronics',
    'Agriculture & Farm', 'Home & Kitchen', 'Vehicles & Parts'
  ]

  const fetchProducts = async () => {
    setLoading(true)

    let query = supabase
      .from('products')
      .select('*')
      .eq('is_approved', true)

    // Search by title or description
    if (searchTerm) {
      query = query.or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
    }

    // Apply filters
    if (filters.minPrice) {
      query = query.gte('price', parseInt(filters.minPrice))
    }
    if (filters.maxPrice) {
      query = query.lte('price', parseInt(filters.maxPrice))
    }
    if (filters.condition) {
      query = query.eq('condition', filters.condition)
    }
    if (filters.district && filters.district !== 'All') {
      query = query.eq('district', filters.district)
    }
    if (filters.category && filters.category !== 'All') {
      query = query.eq('category', filters.category)
    }

    const { data, error } = await query.order('created_at', { ascending: false })

    if (error) console.error(error)
    else setProducts(data || [])

    setLoading(false)
  }

  // Search when user types or filters change
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchProducts()
    }, 400)

    return () => clearTimeout(timeout)
  }, [searchTerm, filters])

  const clearFilters = () => {
    setFilters({
      minPrice: '',
      maxPrice: '',
      condition: '',
      district: '',
      category: ''
    })
    setSearchTerm('')
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Search Header */}
      <div className="bg-white sticky top-0 z-50 border-b p-4">
        <div className="relative">
          <Search className="absolute left-4 top-4 text-gray-400" size={22} />
          <input
            type="text"
            placeholder="Search phones, clothes, laptops..."
            className="w-full bg-gray-100 pl-12 py-4 rounded-2xl focus:outline-none text-lg"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex gap-3 mt-4">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 bg-white border px-5 py-3 rounded-xl text-sm font-medium"
          >
            <Filter size={18} />
            Filters
          </button>

          {(searchTerm || Object.values(filters).some(v => v)) && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-2 text-red-600 text-sm font-medium"
            >
              <X size={18} /> Clear All
            </button>
          )}
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white border-b p-5 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-600">Min Price (UGX)</label>
              <input
                type="number"
                value={filters.minPrice}
                onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
                className="w-full border rounded-lg p-3 mt-1"
                placeholder="10000"
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Max Price (UGX)</label>
              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                className="w-full border rounded-lg p-3 mt-1"
                placeholder="2000000"
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-600 block mb-2">Condition</label>
            <div className="flex gap-3">
              {['', 'new', 'used'].map((cond) => (
                <button
                  key={cond}
                  onClick={() => setFilters(prev => ({ ...prev, condition: cond }))}
                  className={`px-5 py-2 rounded-xl text-sm capitalize border ${
                    filters.condition === cond ? 'bg-green-600 text-white border-green-600' : 'border-gray-300'
                  }`}
                >
                  {cond || 'All'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-600 block mb-2">District</label>
            <select
              value={filters.district}
              onChange={(e) => setFilters(prev => ({ ...prev, district: e.target.value }))}
              className="w-full border rounded-lg p-3"
            >
              {districts.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-600 block mb-2">Category</label>
            <select
              value={filters.category}
              onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
              className="w-full border rounded-lg p-3"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Results */}
      <div className="p-4">
        <p className="text-gray-600 mb-4">
          {loading ? 'Searching...' : `${products.length} results found`}
        </p>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 gap-4">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          !loading && (
            <div className="text-center py-20">
              <p className="text-5xl mb-4">🔍</p>
              <h3 className="font-semibold text-xl">No products found</h3>
              <p className="text-gray-500 mt-2">Try changing your search or filters</p>
            </div>
          )
        )}
      </div>

      <BottomNav />
    </div>
  )
}