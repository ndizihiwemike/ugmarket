'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Product } from '@/types'
import ProductCard from '@/components/product/ProductCard'
import { Package, Eye, PlusCircle } from 'lucide-react'
import Link from 'next/link'

export default function SellerDashboard() {
  const [products, setProducts] = useState<Product[]>([])
  const [stats, setStats] = useState({
    totalProducts: 0,
    approved: 0,
    pending: 0,
    totalViews: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSellerData()
  }, [])

  const fetchSellerData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Fetch products
    const { data: sellerProducts } = await supabase
      .from('products')
      .select('*')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false })

    setProducts(sellerProducts || [])

    // Calculate stats
    const approved = sellerProducts?.filter(p => p.is_approved).length || 0
    const totalViews = sellerProducts?.reduce((sum, p) => sum + (p.views || 0), 0) || 0

    setStats({
      totalProducts: sellerProducts?.length || 0,
      approved,
      pending: (sellerProducts?.length || 0) - approved,
      totalViews
    })

    setLoading(false)
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Seller Dashboard</h1>
          <p className="text-gray-600">Welcome back! Manage your shop</p>
        </div>
        <Link href="/seller/dashboard/add-product">
          <button className="bg-green-600 text-white px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-green-700">
            <PlusCircle size={22} />
            Add New Product
          </button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <div className="bg-white p-6 rounded-3xl shadow-sm">
          <div className="text-green-600 mb-2">
            <Package size={28} />
          </div>
          <p className="text-4xl font-bold">{stats.totalProducts}</p>
          <p className="text-gray-600">Total Products</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm">
          <div className="text-green-600 mb-2">
            <Eye size={28} />
          </div>
          <p className="text-4xl font-bold">{stats.approved}</p>
          <p className="text-gray-600">Approved</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm">
          <p className="text-4xl font-bold text-yellow-600">{stats.pending}</p>
          <p className="text-gray-600">Pending Approval</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm">
          <p className="text-4xl font-bold">{stats.totalViews}</p>
          <p className="text-gray-600">Total Views</p>
        </div>
      </div>

      {/* Recent Products */}
      <div>
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-semibold">My Products</h2>
          <Link href="/seller/dashboard/products" className="text-green-600 font-medium">
            View All →
          </Link>
        </div>

        {loading ? (
          <p>Loading your products...</p>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.slice(0, 8).map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center">
            <Package size={60} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No products yet</h3>
            <p className="text-gray-500 mb-6">Start selling by adding your first product</p>
            <Link href="/seller/dashboard/add-product">
              <button className="bg-green-600 text-white px-8 py-4 rounded-2xl">
                Add Your First Product
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}