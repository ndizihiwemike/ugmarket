import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })

  const { data: { session } } = await supabase.auth.getSession()

  const pathname = req.nextUrl.pathname

  // Public routes (no protection)
  const publicRoutes = ['/login', '/register', '/']
  if (publicRoutes.includes(pathname) || pathname.startsWith('/product/')) {
    return res
  }

  // If no session, redirect to login
  if (!session) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  // Get user role
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single()

  const role = profile?.role || 'buyer'

  // Seller Routes Protection
  if (pathname.startsWith('/seller')) {
    if (role !== 'seller' && role !== 'admin') {
      return NextResponse.redirect(new URL('/', req.url))
    }
  }

  // Admin Routes Protection
  if (pathname.startsWith('/admin')) {
    if (role !== 'admin') {
      return NextResponse.redirect(new URL('/', req.url))
    }
  }

  return res
}

export const config = {
  matcher: [
    '/seller/:path*',
    '/admin/:path*',
    '/dashboard/:path*',
    '/profile',
    '/chat',
  ]
}