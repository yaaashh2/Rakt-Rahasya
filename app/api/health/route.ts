import { NextResponse } from 'next/server'
import { connectToDatabase, DatabaseNotConfiguredError } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await connectToDatabase()
    return NextResponse.json({
      status: 'OK',
      database: 'connected',
      message: 'Rakt Rahasya API is running',
    })
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({
        status: 'OK',
        database: 'not_configured',
        message: 'Rakt Rahasya API is running (add MONGODB_URI to enable persistence)',
      })
    }
    return NextResponse.json(
      {
        status: 'DEGRADED',
        database: 'error',
        message: 'Database connection unavailable',
      },
      { status: 503 }
    )
  }
}
