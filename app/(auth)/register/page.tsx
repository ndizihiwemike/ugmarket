'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    role: 'buyer' as 'buyer' | 'seller',
  })
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Inside handleRegister function, update the signInWithOtp call:

        const { data: authData, error: authError } = await supabase.auth.signInWithOtp({
        phone: `+256${formData.phone.replace(/^0/, '')}`,
        options: {
            data: {
            full_name: formData.full_name,
            role: formData.role,           // This is important
            }
        }
        })
      if (authError) {
        alert(authError.message)
        return
      }

      alert("Registration successful! OTP sent to your phone. Please verify.")
      router.push('/login') // Redirect to login to enter OTP

    } catch (error: any) {
      alert(error.message || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 px-4 py-12">
      <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-green-600">UgMarket</h1>
          <p className="text-gray-600 mt-2">Join Uganda&apos;s trusted marketplace</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-6">
          <div>
            <Label htmlFor="full_name">Full Name</Label>
            <Input
              id="full_name"
              name="full_name"
              type="text"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="John Mukasa"
              required
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="phone">Phone Number</Label>
            <div className="flex mt-1">
              <span className="inline-flex items-center px-4 bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg text-gray-600 font-medium">
                +256
              </span>
              <Input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="700 123 456"
                required
                className="rounded-l-none"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">e.g. 700123456</p>
          </div>

          <div>
            <Label htmlFor="role">I want to join as</Label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full mt-1 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            >
              <option value="buyer">Buyer - Looking to buy items</option>
              <option value="seller">Seller - I want to sell products</option>
            </select>
          </div>

          <Button 
            type="submit" 
            disabled={loading} 
            className="w-full py-7 text-lg font-semibold bg-green-600 hover:bg-green-700"
          >
            {loading ? "Sending OTP..." : "Register & Continue"}
          </Button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-8">
          Already have an account?{' '}
          <Link href="/login" className="text-green-600 font-medium hover:underline">
            Login here
          </Link>
        </p>

        <p className="text-center text-xs text-gray-500 mt-6">
          By registering, you agree to our Terms and Privacy Policy
        </p>
      </div>
    </div>
  )
}