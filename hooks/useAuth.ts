'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export function useAuth(requiredRole?: 'buyer' | 'seller' | 'admin') {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        router.push('/login')
        setLoading(false)
        return
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      setUser(user)
      setProfile(profileData)

      // Role check
      if (requiredRole && profileData?.role !== requiredRole && profileData?.role !== 'admin') {
        router.push('/')
      }

      setLoading(false)
    }

    checkUser()
  }, [requiredRole, router])

  return { user, profile, loading }
}