import { NextRequest, NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import { connectToDatabase } from '@/lib/db'
import { CommunityPost } from '@/lib/models'
import { authenticateRequest, getOptionalUser, handleApiError } from '@/lib/auth'

export const dynamic = 'force-dynamic'

const CATEGORY_MAP: Record<string, 'questions' | 'tips' | 'support'> = {
  question: 'questions',
  questions: 'questions',
  tip: 'tips',
  tips: 'tips',
  support: 'support',
  discussion: 'support',
}

function serializePost(doc: Record<string, unknown>, viewerId: string | null) {
  const isAnonymous = Boolean(doc.isAnonymous)
  const populatedUser = doc.userId as { _id?: unknown; name?: string; avatar?: string } | null
  const authorId =
    populatedUser && typeof populatedUser === 'object' && '_id' in populatedUser
      ? String(populatedUser._id)
      : String(doc.userId || '')

  const likedByRaw = Array.isArray(doc.likedBy) ? doc.likedBy.map((id) => String(id)) : []
  const rawCategory = String(doc.category || 'questions')
  const category = CATEGORY_MAP[rawCategory] || 'questions'

  return {
    id: String(doc._id),
    title: String(doc.title || ''),
    content: String(doc.content || ''),
    category,
    // Never expose name, avatar, or userId for anonymous posts.
    author: isAnonymous
      ? 'Anonymous Member'
      : populatedUser?.name || 'Community Member',
    isAnonymous,
    isMine: Boolean(viewerId && authorId && viewerId === authorId),
    likes: typeof doc.likes === 'number' ? doc.likes : likedByRaw.length,
    likedByMe: Boolean(viewerId && likedByRaw.includes(viewerId)),
    comments: Array.isArray(doc.comments) ? doc.comments.length : 0,
    tags: Array.isArray(doc.tags) ? doc.tags.filter((t) => typeof t === 'string') : [],
    createdAt:
      doc.createdAt instanceof Date
        ? doc.createdAt.toISOString()
        : new Date(String(doc.createdAt || Date.now())).toISOString(),
  }
}

export async function GET(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  try {
    await connectToDatabase()
    const viewer = getOptionalUser(request)

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const page = Math.max(1, Number(searchParams.get('page') || 1))
    const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') || 20)))

    const query: Record<string, unknown> = {}
    if (category && category !== 'all') {
      const normalized = CATEGORY_MAP[category]
      if (normalized === 'questions') {
        query.category = { $in: ['question', 'questions'] }
      } else if (normalized === 'tips') {
        query.category = { $in: ['tip', 'tips'] }
      } else if (normalized === 'support') {
        query.category = { $in: ['support', 'discussion'] }
      }
    }

    const docs = await CommunityPost.find(query)
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)
      .lean()

    const posts = docs.map((doc) =>
      serializePost(doc as unknown as Record<string, unknown>, viewer?.userId ?? null)
    )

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
    const title = typeof body?.title === 'string' ? body.title.trim() : ''
    const content = typeof body?.content === 'string' ? body.content.trim() : ''
    const category = CATEGORY_MAP[String(body?.category || 'questions')] || 'questions'

    if (title.length < 3 || title.length > 140) {
      outcome = 'validation_error'
      return NextResponse.json(
        { error: 'Title must be between 3 and 140 characters.' },
        { status: 400 }
      )
    }
    if (content.length < 5 || content.length > 3000) {
      outcome = 'validation_error'
      return NextResponse.json(
        { error: 'Message must be between 5 and 3000 characters.' },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const post = new CommunityPost({
      title,
      content,
      category,
      isAnonymous: body?.isAnonymous !== false,
      tags: Array.isArray(body?.tags)
        ? body.tags.filter((t: unknown) => typeof t === 'string').slice(0, 5)
        : [category],
      userId: auth.user.userId,
      likedBy: [],
      likes: 0,
    })

    await post.save()
    await post.populate('userId', 'name avatar')

    outcome = 'success'
    return NextResponse.json(
      {
        message: 'Post created successfully',
        post: serializePost(post.toObject() as unknown as Record<string, unknown>, auth.user.userId),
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

export async function PATCH(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  const auth = authenticateRequest(request)
  if (auth.errorResponse) {
    metric('community_posts.request', 1, { method: 'PATCH', outcome: 'unauthorized' })
    return auth.errorResponse
  }

  try {
    const body = await request.json()
    const postId = typeof body?.postId === 'string' ? body.postId : ''
    if (!postId) {
      return NextResponse.json({ error: 'postId is required.' }, { status: 400 })
    }

    await connectToDatabase()
    const existing = await CommunityPost.findById(postId)
    if (!existing) {
      outcome = 'not_found'
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 })
    }

    const likedList: string[] = Array.isArray(existing.likedBy)
      ? existing.likedBy.map((id: unknown) => String(id))
      : []
    const alreadyLiked = likedList.includes(auth.user.userId)

    const updated = await CommunityPost.findByIdAndUpdate(
      postId,
      alreadyLiked
        ? { $pull: { likedBy: auth.user.userId } }
        : { $addToSet: { likedBy: auth.user.userId } },
      { new: true }
    )

    if (!updated) {
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 })
    }

    updated.likes = Array.isArray(updated.likedBy) ? updated.likedBy.length : 0
    await updated.save()
    await updated.populate('userId', 'name avatar')

    outcome = 'success'
    return NextResponse.json({
      post: serializePost(updated.toObject() as unknown as Record<string, unknown>, auth.user.userId),
    })
  } catch (error) {
    return handleApiError('Community post like error', error)
  } finally {
    metric('community_posts.request', 1, { method: 'PATCH', outcome })
    metric('community_posts.duration_ms', performance.now() - startedAt, { method: 'PATCH', outcome })
  }
}

export async function DELETE(request: NextRequest) {
  const startedAt = performance.now()
  let outcome = 'error'

  const auth = authenticateRequest(request)
  if (auth.errorResponse) {
    metric('community_posts.request', 1, { method: 'DELETE', outcome: 'unauthorized' })
    return auth.errorResponse
  }

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'Post id is required.' }, { status: 400 })
    }

    await connectToDatabase()
    const deleted = await CommunityPost.findOneAndDelete({
      _id: id,
      userId: auth.user.userId,
    }).lean()

    if (!deleted) {
      outcome = 'not_found'
      return NextResponse.json({ error: 'Post not found.' }, { status: 404 })
    }

    outcome = 'success'
    return NextResponse.json({ message: 'Post deleted.' })
  } catch (error) {
    return handleApiError('Community post deletion error', error)
  } finally {
    metric('community_posts.request', 1, { method: 'DELETE', outcome })
    metric('community_posts.duration_ms', performance.now() - startedAt, { method: 'DELETE', outcome })
  }
}
