'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Users, Package, CheckCircle, Clock, TrendingUp } from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    pendingProducts: 0,
    approvedProducts: 0,
  })
  const [recentProducts, setRecentProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    setLoading(true)

    // Total Users
    const { count: usersCount } = await supabase.from('profiles').select('*', { count: 'exact' })

    // Products
    const { count: productsCount } = await supabase.from('products').select('*', { count: 'exact' })
    const { count: pendingCount } = await supabase.from('products').select('*', { count: 'exact' }).eq('is_approved', false)

    // Recent Products
    const { data: recent } = await supabase
      .from('products')
      .select('*, profiles(full_name)')
      .order('created_at', { ascending: false })
      .limit(8)

    setStats({
      totalUsers: usersCount || 0,
      totalProducts: productsCount || 0,
      pendingProducts: pendingCount || 0,
      approvedProducts: (productsCount || 0) - (pendingCount || 0),
    })

    setRecentProducts(recent || [])
    setLoading(false)
  }

  const approveProduct = async (id: string) => {
    const { error } = await supabase
      .from('products')
      .update({ is_approved: true })
      .eq('id', id)

    if (!error) {
      alert("Product approved!")
      fetchStats()
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
      <p className="text-gray-600 mb-10">Monitor and manage UgMarket</p>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <div className="bg-white p-6 rounded-3xl shadow">
          <Users className="text-blue-600 mb-4" size={32} />
          <p className="text-4xl font-bold">{stats.totalUsers}</p>
          <p className="text-gray-600">Total Users</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow">
          <Package className="text-purple-600 mb-4" size={32} />
          <p className="text-4xl font-bold">{stats.totalProducts}</p>
          <p className="text-gray-600">Total Listings</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow">
          <Clock className="text-yellow-600 mb-4" size={32} />
          <p className="text-4xl font-bold text-yellow-600">{stats.pendingProducts}</p>
          <p className="text-gray-600">Pending Approval</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow">
          <CheckCircle className="text-green-600 mb-4" size={32} />
          <p className="text-4xl font-bold text-green-600">{stats.approvedProducts}</p>
          <p className="text-gray-600">Approved Products</p>
        </div>
      </div>

      {/* Recent Listings Needing Approval */}
      <div>
        <h2 className="text-2xl font-semibold mb-6 flex items-center gap-3">
          Recent Listings
          {stats.pendingProducts > 0 && (
            <span className="bg-red-100 text-red-700 text-sm px-3 py-1 rounded-full font-medium">
              {stats.pendingProducts} pending
            </span>
          )}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-2xl overflow-hidden shadow">
              <img
                src={product.images?.[0]}
                alt={product.title}
                className="w-full h-52 object-cover"
              />
              <div className="p-5">
                <h3 className="font-semibold">{product.title}</h3>
                <p className="text-green-600 font-bold mt-1">
                  UGX {product.price.toLocaleString()}
                </p>
                <p className="text-sm text-gray-500 mt-1">By: {product.profiles?.full_name}</p>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => approveProduct(product.id)}
                    className="flex-1 bg-green-600 text-white py-3 rounded-xl text-sm font-medium"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => alert("Rejected (you can enhance this later)")}
                    className="flex-1 border border-red-300 text-red-600 py-3 rounded-xl text-sm font-medium"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}