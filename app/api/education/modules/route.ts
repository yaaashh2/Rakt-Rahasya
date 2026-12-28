import { NextRequest, NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { EducationModule } from '@/lib/models'
import { handleApiError } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  try {
    await connectToDatabase()

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const difficulty = searchParams.get('difficulty')

    const query: Record<string, string> = {}
    if (category) query.category = category
    if (difficulty) query.difficulty = difficulty

    const modules = await EducationModule.find(query).lean()
    outcome = 'success'
    return NextResponse.json(modules)
  } catch (error) {
    return handleApiError('Education modules fetch error', error)
  } finally {
    metric('education.fetch', 1, { outcome })
    metric('education.duration_ms', performance.now() - startedAt, { outcome })
  }
}
