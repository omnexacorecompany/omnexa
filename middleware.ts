import { NextRequest, NextResponse } from 'next/server'

/**
 * OMNEXA — Route Protection Middleware
 *
 * Protected routes:
 *  /admin/*      → requires admin role (checked via cookie set by auth-context)
 *  /dashboard/*  → requires any authenticated user
 *  /order/*      → requires any authenticated user
 *  /apply/*      → requires any authenticated user
 */

// Routes that require authentication
const AUTH_REQUIRED = ['/dashboard', '/order', '/apply']

// Routes that require admin role
const ADMIN_REQUIRED = ['/admin']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Read the session cookie set by the client after Firebase sign-in
  const sessionToken = request.cookies.get('omnexa-session')?.value
  const userRole = request.cookies.get('omnexa-role')?.value

  const isAuthenticated = Boolean(sessionToken)
  const isAdmin = userRole === 'admin'

  // ── Admin routes ──────────────────────────────────────────
  const needsAdmin = ADMIN_REQUIRED.some((path) => pathname.startsWith(path))
  if (needsAdmin) {
    if (!isAuthenticated) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', pathname)
      loginUrl.searchParams.set('reason', 'auth_required')
      return NextResponse.redirect(loginUrl)
    }
    if (!isAdmin) {
      // Authenticated but not admin → redirect to dashboard
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  // ── Auth-required routes ──────────────────────────────────
  const needsAuth = AUTH_REQUIRED.some((path) => pathname.startsWith(path))
  if (needsAuth && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    loginUrl.searchParams.set('reason', 'auth_required')
    return NextResponse.redirect(loginUrl)
  }

  // ── Already logged in, trying to visit login/register ─────
  if (isAuthenticated && (pathname === '/login' || pathname === '/register')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/dashboard/:path*',
    '/order/:path*',
    '/apply/:path*',
    '/login',
    '/register',
  ],
}
