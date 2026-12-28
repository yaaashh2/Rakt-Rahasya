import { NextRequest, NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { Resource } from '@/lib/models'
import { handleApiError } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  try {
    await connectToDatabase()

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const category = searchParams.get('category')

    const query: Record<string, string> = {}
    if (type) query.type = type
    if (category) query.category = category

    const resources = await Resource.find(query).lean()
    outcome = 'success'
    return NextResponse.json(resources)
  } catch (error) {
    return handleApiError('Resources fetch error', error)
  } finally {
    metric('resources.fetch', 1, { outcome })
    metric('resources.duration_ms', performance.now() - startedAt, { outcome })
  }
}
