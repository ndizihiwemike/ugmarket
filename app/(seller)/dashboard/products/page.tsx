'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/product/ProductCard'
import { Product } from '@/types'
import { Edit, Trash2, Eye, PlusCircle } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function MyProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    fetchMyProducts()
  }, [])

  const fetchMyProducts = async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) return

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false })

    if (error) console.error(error)
    else setProducts(data || [])

    setLoading(false)
  }

  const handleDelete = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return

    setDeletingId(productId)

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', productId)

    if (error) {
      alert("Failed to delete product")
    } else {
      setProducts(prev => prev.filter(p => p.id !== productId))
      alert("Product deleted successfully")
    }

    setDeletingId(null)
  }

  const toggleApprovalView = (product: Product) => {
    alert(`Status: ${product.is_approved ? 'Approved' : 'Pending Admin Approval'}\nViews: ${product.views}`)
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Products</h1>
          <p className="text-gray-600">{products.length} listings</p>
        </div>
        
        <Link href="/seller/dashboard/add-product">
          <Button className="bg-green-600 hover:bg-green-700 flex items-center gap-2">
            <PlusCircle size={20} />
            Add New Product
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <p>Loading your products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center">
          <p className="text-6xl mb-4">📦</p>
          <h3 className="text-2xl font-semibold mb-3">No products yet</h3>
          <p className="text-gray-500 mb-8">Start building your shop by adding products</p>
          <Link href="/seller/dashboard/add-product">
            <Button size="lg">Add Your First Product</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
              {/* Product Image */}
              <div className="relative h-52">
                <img
                  src={product.images?.[0] || '/placeholder.jpg'}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
                
                <div className={`absolute top-3 right-3 px-3 py-1 text-xs font-medium rounded-full ${
                  product.is_approved 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {product.is_approved ? 'Approved' : 'Pending'}
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-semibold text-lg line-clamp-2">{product.title}</h3>
                
                <p className="text-2xl font-bold text-green-600 mt-2">
                  UGX {product.price.toLocaleString()}
                </p>

                <div className="flex justify-between text-sm text-gray-500 mt-4">
                  <span>{product.district}</span>
                  <span>{product.condition?.toUpperCase()}</span>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mt-6">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex-1"
                    onClick={() => toggleApprovalView(product)}
                  >
                    <Eye size={18} className="mr-2" />
                    View
                  </Button>

                  <Link href={`/seller/dashboard/edit/${product.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Edit size={18} className="mr-2" />
                      Edit
                    </Button>
                  </Link>

                  <Button 
                    variant="destructive" 
                    size="sm"
                    className="flex-1"
                    onClick={() => handleDelete(product.id)}
                    disabled={deletingId === product.id}
                  >
                    <Trash2 size={18} className="mr-2" />
                    {deletingId === product.id ? "Deleting..." : "Delete"}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}