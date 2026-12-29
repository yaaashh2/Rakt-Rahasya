import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { DatabaseNotConfiguredError } from '@/lib/db'

export interface AuthTokenPayload {
  userId: string
  email: string | null
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim()
  if (secret) return secret
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is not configured in production environment')
  }
  return 'rakt-rahasya-dev-secret'
}

export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '30d' })
}

export function getOptionalUser(request: NextRequest): AuthTokenPayload | null {
  const authHeader = request.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null
  if (!token) return null
  try {
    return jwt.verify(token, getJwtSecret()) as AuthTokenPayload
  } catch {
    return null
  }
}

export function authenticateRequest(
  request: NextRequest
): { user: AuthTokenPayload; errorResponse: null } | { user: null; errorResponse: NextResponse } {
  const authHeader = request.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null

  if (!token) {
    return {
      user: null,
      errorResponse: NextResponse.json({ error: 'Authentication required' }, { status: 401 }),
    }
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AuthTokenPayload
    if (!decoded?.userId) {
      return {
        user: null,
        errorResponse: NextResponse.json({ error: 'Invalid token' }, { status: 401 }),
      }
    }
    return { user: decoded, errorResponse: null }
  } catch (err) {
    if (err instanceof Error && /JWT_SECRET is not configured/.test(err.message)) {
      return {
        user: null,
        errorResponse: NextResponse.json(
          { error: 'Authentication is not configured on the server.' },
          { status: 503 }
        ),
      }
    }
    return {
      user: null,
      errorResponse: NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 }),
    }
  }
}

export function handleApiError(label: string, error: unknown): NextResponse {
  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json({ error: error.message }, { status: 503 })
  }
  const message = error instanceof Error ? error.message : 'Internal server error'
  if (/JWT_SECRET is not configured/.test(message)) {
    return NextResponse.json(
      { error: 'Authentication is not configured on the server.' },
      { status: 503 }
    )
  }
  if (
    /ECONNREFUSED|ENOTFOUND|ServerSelectionError|timed out|MongoNetworkError/i.test(message)
  ) {
    return NextResponse.json(
      { error: 'Database is temporarily unavailable. Please try again shortly.' },
      { status: 503 }
    )
  }
  console.error(`${label}:`, error)
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
}
