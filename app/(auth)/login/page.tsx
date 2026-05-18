'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

export default function LoginPage() {
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setLoading(true)
    const { error } = await supabase.auth.signInWithOtp({
      phone: `+256${phone.replace(/^0/, '')}`, // Uganda number format
    })
    if (error) alert(error.message)
    else alert("OTP sent! Check your SMS")
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-8 text-green-600">UgMarket</h1>
        
        <h2 className="text-2xl font-semibold mb-6">Welcome Back</h2>

        <div className="space-y-4">
          <div>
            <label>Phone Number</label>
            <div className="flex mt-1">
              <span className="bg-gray-100 px-4 flex items-center border border-r-0 rounded-l-lg">+256</span>
              <Input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="700 123 456"
                className="rounded-l-none"
              />
            </div>
          </div>

          <Button onClick={handleLogin} disabled={loading} className="w-full py-6 text-lg bg-green-600">
            {loading ? "Sending OTP..." : "Send OTP"}
          </Button>

          <p className="text-center text-sm text-gray-600">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="text-green-600 font-medium">Register</Link>
          </p>
        </div>
      </div>
    </div>
  )
}