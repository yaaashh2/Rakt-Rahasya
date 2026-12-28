import { NextRequest, NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { CommunityPost } from '@/lib/models'
import { authenticateRequest, handleApiError } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  try {
    await connectToDatabase()

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const page = Math.max(1, Number(searchParams.get('page') || 1))
    const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') || 10)))

    const query = category ? { category } : {}
    const posts = await CommunityPost.find(query)
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)
      .lean()

    outcome = 'success'
    return NextResponse.json(posts)
  } catch (error) {
    return handleApiError('Community posts fetch error', error)
  } finally {
    metric('community_posts.request', 1, { method: 'GET', outcome })
    metric('community_posts.duration_ms', performance.now() - startedAt, { method: 'GET', outcome })
  }
}

export async function POST(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  const auth = authenticateRequest(request)
  if (auth.errorResponse) {
    metric('community_posts.request', 1, { method: 'POST', outcome: 'unauthorized' })
    return auth.errorResponse
  }

  try {
    const body = await request.json()
    await connectToDatabase()

    const post = new CommunityPost({
      title: body.title,
      content: body.content,
      category: body.category,
      isAnonymous: body.isAnonymous ?? true,
      tags: Array.isArray(body.tags) ? body.tags : [],
      userId: auth.user.userId,
    })

    await post.save()

    outcome = 'success'
    return NextResponse.json(
      {
        message: 'Post created successfully',
        post,
      },
      { status: 201 }
    )
  } catch (error) {
    return handleApiError('Community post creation error', error)
  } finally {
    metric('community_posts.request', 1, { method: 'POST', outcome })
    metric('community_posts.duration_ms', performance.now() - startedAt, { method: 'POST', outcome })
  }
}
