import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const { pathname } = req.nextUrl
  const session = req.auth

  // Public routes
  if (pathname === '/login' || pathname === '/api/auth' || pathname.startsWith('/api/auth/')) {
    return NextResponse.next()
  }

  // Not logged in → redirect to login
  if (!session) {
    const loginUrl = new URL('/login', req.url)
    return NextResponse.redirect(loginUrl)
  }

  const role = (session.user as any)?.role
  const isAdmin = role === 'ADMIN'
  const isManager = role === 'MANAGER' || isAdmin
  const isEmployee = role === 'EMPLOYEE' || isManager

  // Admin-only routes
  if (pathname.startsWith('/admin') && !isAdmin) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // Manager-only routes
  if (pathname.startsWith('/manager') && !isManager) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // API route protection
  if (pathname.startsWith('/api/')) {
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    // Admin-only API routes
    if ((pathname.includes('/cycles') || pathname.includes('/audit') || pathname.includes('/escalations')) && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)'],
}
