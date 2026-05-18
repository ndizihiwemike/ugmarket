'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Upload, X, Loader2, ArrowLeft } from 'lucide-react'

export default function EditProductPage() {
  const params = useParams()
  const router = useRouter()
  
  const [formData, setFormData] = useState({
    title: '',
    price: '',
    description: '',
    condition: 'new' as 'new' | 'used',
    stock: '1',
    district: 'Kampala',
    category: 'Phones & Accessories',
  })

  const [images, setImages] = useState<File[]>([])
  const [existingImages, setExistingImages] = useState<string[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchProduct()
  }, [])

  const fetchProduct = async () => {
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', params.id)
      .single()

    if (error || !product) {
      alert("Product not found")
      router.push('/seller/dashboard/products')
      return
    }

    setFormData({
      title: product.title,
      price: product.price.toString(),
      description: product.description || '',
      condition: product.condition,
      stock: product.stock.toString(),
      district: product.district || 'Kampala',
      category: product.category || 'Phones & Accessories',
    })

    setExistingImages(product.images || [])
    setLoading(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleNewImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      setImages(prev => [...prev, ...newFiles].slice(0, 6))
      
      newFiles.forEach(file => {
        setImagePreviews(prev => [...prev, URL.createObjectURL(file)])
      })
    }
  }

  const removeExistingImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index))
  }

  const removeNewImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
    setImagePreviews(prev => prev.filter((_, i) => i !== index))
  }

  const uploadNewImages = async (): Promise<string[]> => {
    const uploadedUrls: string[] = []

    for (const file of images) {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `products/${fileName}`

      const { error } = await supabase.storage
        .from('product-images')
        .upload(filePath, file)

      if (!error) {
        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath)
        uploadedUrls.push(publicUrl)
      }
    }
    return uploadedUrls
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const newImageUrls = await uploadNewImages()
      const allImages = [...existingImages, ...newImageUrls]

      const { error } = await supabase
        .from('products')
        .update({
          title: formData.title,
          price: parseInt(formData.price),
          description: formData.description,
          images: allImages,
          condition: formData.condition,
          stock: parseInt(formData.stock),
          district: formData.district,
          category: formData.category,
          updated_at: new Date().toISOString()
        })
        .eq('id', params.id)

      if (error) throw error

      alert("Product updated successfully!")
      router.push('/seller/dashboard/products')

    } catch (error: any) {
      alert(error.message || "Failed to update product")
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-10 text-center">Loading product...</div>

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-green-600 text-white p-5 flex items-center gap-4">
        <button onClick={() => router.back()}>
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-2xl font-bold">Edit Product</h1>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-8 max-w-2xl mx-auto">
        
        {/* Images */}
        <div>
          <Label>Current & New Photos</Label>
          
          <div className="grid grid-cols-3 gap-3 mt-3">
            {/* Existing Images */}
            {existingImages.map((url, index) => (
              <div key={`existing-${index}`} className="relative aspect-square border rounded-xl overflow-hidden">
                <img src={url} alt="product" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeExistingImage(index)}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
                >
                  <X size={16} />
                </button>
              </div>
            ))}

            {/* New Images Previews */}
            {imagePreviews.map((preview, index) => (
              <div key={`new-${index}`} className="relative aspect-square border rounded-xl overflow-hidden">
                <img src={preview} alt="preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeNewImage(index)}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
                >
                  <X size={16} />
                </button>
              </div>
            ))}

            {/* Upload Button */}
            {existingImages.length + images.length < 6 && (
              <label className="aspect-square border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-green-500">
                <Upload size={32} className="text-gray-400" />
                <span className="text-sm text-gray-500 mt-2">Add More</span>
                <input type="file" accept="image/*" multiple onChange={handleNewImageChange} className="hidden" />
              </label>
            )}
          </div>
        </div>

        {/* Title */}
        <div>
          <Label htmlFor="title">Product Title</Label>
          <Input id="title" name="title" value={formData.title} onChange={handleInputChange} required />
        </div>

        {/* Price & Condition */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="price">Price (UGX)</Label>
            <Input id="price" name="price" type="number" value={formData.price} onChange={handleInputChange} required />
          </div>
          <div>
            <Label htmlFor="condition">Condition</Label>
            <select id="condition" name="condition" value={formData.condition} onChange={handleInputChange} className="w-full border rounded-lg p-3">
              <option value="new">New</option>
              <option value="used">Used</option>
            </select>
          </div>
        </div>

        {/* Category & District */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="category">Category</Label>
            <select id="category" name="category" value={formData.category} onChange={handleInputChange} className="w-full border rounded-lg p-3">
              <option value="Phones & Accessories">Phones & Accessories</option>
              <option value="Fashion & Clothing">Fashion & Clothing</option>
              <option value="Electronics">Electronics</option>
              <option value="Agriculture & Farm">Agriculture & Farm</option>
              <option value="Home & Kitchen">Home & Kitchen</option>
              <option value="Vehicles & Parts">Vehicles & Parts</option>
            </select>
          </div>

          <div>
            <Label htmlFor="district">District</Label>
            <select id="district" name="district" value={formData.district} onChange={handleInputChange} className="w-full border rounded-lg p-3">
              <option value="Kampala">Kampala</option>
              <option value="Wakiso">Wakiso</option>
              <option value="Mukono">Mukono</option>
              <option value="Mbarara">Mbarara</option>
              <option value="Gulu">Gulu</option>
              <option value="Jinja">Jinja</option>
            </select>
          </div>
        </div>

        {/* Stock & Description */}
        <div>
          <Label htmlFor="stock">Stock Quantity</Label>
          <Input id="stock" name="stock" type="number" value={formData.stock} onChange={handleInputChange} min="1" />
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" name="description" value={formData.description} onChange={handleInputChange} rows={5} required />
        </div>

        <Button type="submit" disabled={saving} className="w-full py-7 text-lg bg-green-600">
          {saving ? (
            <>Saving Changes <Loader2 className="ml-2 animate-spin" /></>
          ) : (
            "Update Product"
          )}
        </Button>
      </form>
    </div>
  )
}