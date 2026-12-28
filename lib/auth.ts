import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { DatabaseNotConfiguredError } from '@/lib/db'

export interface AuthTokenPayload {
  userId: string
  email: string | null
}

function getJwtSecret(): string {
  return process.env.JWT_SECRET || 'rakt-rahasya-dev-secret'
}

export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '30d' })
}

export function authenticateRequest(
  request: NextRequest
): { user: AuthTokenPayload; errorResponse: null } | { user: null; errorResponse: NextResponse } {
  const authHeader = request.headers.get('authorization')
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null

  if (!token) {
    return {
      user: null,
      errorResponse: NextResponse.json({ error: 'Access token required' }, { status: 401 }),
    }
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AuthTokenPayload
    return { user: decoded, errorResponse: null }
  } catch {
    return {
      user: null,
      errorResponse: NextResponse.json({ error: 'Invalid token' }, { status: 403 }),
    }
  }
}

export function handleApiError(label: string, error: unknown): NextResponse {
  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json({ error: error.message }, { status: 503 })
  }
  const message = error instanceof Error ? error.message : 'Internal server error'
  if (
    /ECONNREFUSED|ENOTFOUND|ServerSelectionError|timed out|MongoNetworkError/i.test(message)
  ) {
    return NextResponse.json(
      { error: 'Database unavailable. Check MONGODB_URI and ensure MongoDB Atlas Cluster0 is resumed.' },
      { status: 503 }
    )
  }
  console.error(`${label}:`, error)
  return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
}
