'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useRouter } from 'next/navigation'
import { Upload, X, Loader2 } from 'lucide-react'

export default function AddProductPage() {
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
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files)
      setImages(prev => [...prev, ...newFiles].slice(0, 6)) // Max 6 images

      newFiles.forEach(file => {
        const preview = URL.createObjectURL(file)
        setImagePreviews(prev => [...prev, preview])
      })
    }
  }

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
    setImagePreviews(prev => {
      URL.revokeObjectURL(prev[index])
      return prev.filter((_, i) => i !== index)
    })
  }

  const uploadImages = async (): Promise<string[]> => {
    const uploadedUrls: string[] = []

    for (const file of images) {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `products/${fileName}`

      const { error } = await supabase.storage
        .from('product-images')
        .upload(filePath, file)

      if (error) {
        console.error('Upload error:', error)
        continue
      }

      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath)

      uploadedUrls.push(publicUrl)
    }

    return uploadedUrls
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // 1. Upload images
      setUploading(true)
      const imageUrls = await uploadImages()
      setUploading(false)

      if (imageUrls.length === 0) {
        alert("Please upload at least one image")
        return
      }

      // 2. Insert product
      const { error } = await supabase
        .from('products')
        .insert({
          title: formData.title,
          price: parseInt(formData.price),
          description: formData.description,
          images: imageUrls,
          condition: formData.condition,
          stock: parseInt(formData.stock),
          district: formData.district,
          category: formData.category,
          seller_id: (await supabase.auth.getUser()).data.user?.id,
          is_approved: false, // Admin must approve
        })

      if (error) throw error

      alert("Product uploaded successfully! Waiting for admin approval.")
      router.push('/seller/dashboard/products')

    } catch (error: any) {
      alert(error.message || "Failed to add product")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-green-600 text-white p-5">
        <h1 className="text-2xl font-bold">Add New Product</h1>
        <p className="text-green-100">Fill in the details below</p>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-8 max-w-2xl mx-auto">
        
        {/* Image Upload */}
        <div>
          <Label className="mb-2 block">Product Photos (Max 6)</Label>
          <div className="grid grid-cols-3 gap-3">
            {imagePreviews.map((preview, index) => (
              <div key={index} className="relative aspect-square border rounded-xl overflow-hidden">
                <img src={preview} alt="preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"
                >
                  <X size={16} />
                </button>
              </div>
            ))}

            {images.length < 6 && (
              <label className="aspect-square border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-green-500 transition-colors">
                <Upload size={32} className="text-gray-400" />
                <span className="text-sm text-gray-500 mt-2">Add Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        {/* Title */}
        <div>
          <Label htmlFor="title">Product Title</Label>
          <Input
            id="title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="e.g. Samsung Galaxy A15"
            required
          />
        </div>

        {/* Price & Condition */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="price">Price (UGX)</Label>
            <Input
              id="price"
              name="price"
              type="number"
              value={formData.price}
              onChange={handleInputChange}
              placeholder="450000"
              required
            />
          </div>
          <div>
            <Label htmlFor="condition">Condition</Label>
            <select
              id="condition"
              name="condition"
              value={formData.condition}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg p-3"
            >
              <option value="new">New</option>
              <option value="used">Used</option>
            </select>
          </div>
        </div>

        {/* Category & District */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg p-3"
            >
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
            <select
              id="district"
              name="district"
              value={formData.district}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg p-3"
            >
              <option value="Kampala">Kampala</option>
              <option value="Wakiso">Wakiso</option>
              <option value="Mukono">Mukono</option>
              <option value="Mbarara">Mbarara</option>
              <option value="Gulu">Gulu</option>
              <option value="Jinja">Jinja</option>
            </select>
          </div>
        </div>

        {/* Stock */}
        <div>
          <Label htmlFor="stock">Stock Quantity</Label>
          <Input
            id="stock"
            name="stock"
            type="number"
            value={formData.stock}
            onChange={handleInputChange}
            min="1"
          />
        </div>

        {/* Description */}
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={5}
            placeholder="Describe the item, any defects, warranty, etc..."
            required
          />
        </div>

        <Button 
          type="submit" 
          disabled={loading || uploading} 
          className="w-full py-7 text-lg bg-green-600 hover:bg-green-700"
        >
          {uploading ? (
            <>Uploading images <Loader2 className="ml-2 animate-spin" /></>
          ) : loading ? (
            "Posting Product..."
          ) : (
            "Post Product"
          )}
        </Button>
      </form>
    </div>
  )
}