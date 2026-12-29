'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Heart, MessageCircle, Plus, Search, Shield, Trash2, X } from 'lucide-react'
import toast from 'react-hot-toast'
import AppShell from '@/components/AppShell'
import {
  CommunityPostItem,
  createCommunityPost,
  deleteCommunityPost,
  fetchCommunityPosts,
  hasAuthToken,
  toggleCommunityPostLike,
} from '@/lib/api'
import { formatIsoDateMedium } from '@/lib/cycle'

const tabs = [
  { id: 'all', label: 'All posts' },
  { id: 'questions', label: 'Questions' },
  { id: 'tips', label: 'Tips' },
  { id: 'support', label: 'Support' },
] as const

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'questions' | 'tips' | 'support'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [posts, setPosts] = useState<CommunityPostItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [signedIn, setSignedIn] = useState(false)
  const [showCompose, setShowCompose] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [newCategory, setNewCategory] = useState<'questions' | 'tips' | 'support'>('questions')
  const [anonymous, setAnonymous] = useState(true)
  const [isPublishing, setIsPublishing] = useState(false)

  useEffect(() => {
    setSignedIn(hasAuthToken())
    setIsLoading(true)
    fetchCommunityPosts(activeTab)
      .then((res) => {
        setPosts(res)
        setLoadError(null)
      })
      .catch((err) => {
        setLoadError(
          err instanceof Error ? err.message : 'Unable to load community posts right now.'
        )
      })
      .finally(() => setIsLoading(false))
  }, [activeTab])

  const filteredPosts = posts.filter((post) => {
    const q = searchQuery.toLowerCase()
    if (!q) return true
    return (
      post.title.toLowerCase().includes(q) ||
      post.content.toLowerCase().includes(q) ||
      post.tags.some((t) => t.toLowerCase().includes(q))
    )
  })

  const handleToggleLike = async (id: string) => {
    if (!signedIn) {
      toast.error('Sign in to like posts')
      return
    }
    try {
      const res = await toggleCommunityPostLike(id)
      setPosts((prev) => prev.map((post) => (post.id === id ? res.post : post)))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update like')
    }
  }

  const handleDeletePost = async (id: string) => {
    try {
      await deleteCommunityPost(id)
      setPosts((prev) => prev.filter((post) => post.id !== id))
      toast.success('Post deleted')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not delete post')
    }
  }

  const handlePublish = async () => {
    if (!signedIn) {
      toast.error('Sign in to publish a post')
      return
    }
    if (newTitle.trim().length < 3 || newContent.trim().length < 5) {
      toast.error('Enter a title (3+ chars) and message (5+ chars)')
      return
    }
    setIsPublishing(true)
    try {
      const res = await createCommunityPost({
        title: newTitle.trim(),
        content: newContent.trim(),
        category: newCategory,
        isAnonymous: anonymous,
        tags: [newCategory],
      })
      setPosts((prev) => [res.post, ...prev])
      setNewTitle('')
      setNewContent('')
      setShowCompose(false)
      toast.success('Post published')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not publish post')
    } finally {
      setIsPublishing(false)
    }
  }

  return (
    <AppShell
      title="Truth Circle"
      subtitle="Global peer discussions with true server-side anonymous posting"
      action={
        signedIn ? (
          <button
            type="button"
            onClick={() => setShowCompose(true)}
            className="btn-primary py-2 px-4 text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>New post</span>
          </button>
        ) : (
          <Link href="/login" className="btn-primary py-2 px-4 text-xs sm:text-sm">
            <span>Sign in to post</span>
          </Link>
        )
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                strokeWidth={1.5}
              />
              <input
                type="text"
                placeholder="Search discussions"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-surface pl-10"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto max-w-full min-w-0 bg-[var(--bg-card)] border border-[color:var(--hairline)] p-1 rounded-lg">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                    activeTab === tab.id
                      ? 'bg-[var(--bg-raised)] text-[var(--ink-primary)] border border-[color:var(--hairline-strong)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loadError ? (
            <div className="card-dark border-[color:var(--accent)] p-6 text-xs text-[var(--ink-secondary)]">
              {loadError}
            </div>
          ) : isLoading ? (
            <div className="card-dark p-8 text-center text-sm text-[var(--ink-muted)]">
              Loading community discussions...
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="card-dark p-10 text-center space-y-2">
              <p className="text-sm font-medium text-[var(--ink-primary)]">No discussions yet</p>
              <p className="text-xs text-[var(--ink-muted)]">
                Be the first member to ask a question or share a tip with the community.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPosts.map((post) => (
                <article key={post.id} className="card-dark p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[var(--bg-raised)] border border-[color:var(--hairline)] flex items-center justify-center text-xs font-mono text-[var(--ink-primary)] shrink-0">
                        {post.isAnonymous ? 'A' : post.author.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <span className="text-sm font-medium text-[var(--ink-primary)] truncate block">
                          {post.author}
                        </span>
                        <p className="text-xs font-mono text-[var(--ink-muted)]">
                          {formatIsoDateMedium(post.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-[var(--bg-raised)] border border-[color:var(--hairline)] text-xs text-[var(--ink-secondary)] capitalize">
                        {post.category}
                      </span>
                      {post.isMine && (
                        <button
                          type="button"
                          onClick={() => handleDeletePost(post.id)}
                          aria-label="Delete your post"
                          className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-medium text-[var(--ink-primary)] mb-1">
                      {post.title}
                    </h3>
                    <p className="text-sm leading-6 text-[var(--ink-secondary)] whitespace-pre-line">
                      {post.content}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[color:var(--hairline)]">
                    <div className="flex items-center gap-4 text-xs text-[var(--ink-muted)] font-mono tabular-nums">
                      <button
                        type="button"
                        onClick={() => handleToggleLike(post.id)}
                        className={`inline-flex items-center gap-1.5 transition-colors ${
                          post.likedByMe
                            ? 'text-[var(--accent)]'
                            : 'hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{post.likes}</span>
                      </button>
                      <span className="inline-flex items-center gap-1.5">
                        <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{post.comments}</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {post.tags.slice(0, 2).map((tag) => (
                        <span key={tag} className="text-[11px] font-mono text-[var(--ink-muted)]">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="card-dark space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
              <h2 className="text-sm font-medium text-[var(--ink-primary)]">
                Safe space guidelines
              </h2>
            </div>
            <p className="text-xs leading-5 text-[var(--ink-secondary)]">
              Be kind, respectful, and remember that everyone&apos;s experience is valid. When anonymous posting is enabled, your name and identity are stripped on the server before posts are returned.
            </p>
          </div>
        </aside>
      </div>

      {showCompose && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowCompose(false)}
        >
          <div
            className="card-dark max-w-lg w-full p-6 space-y-4 border-[color:var(--hairline-strong)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-medium text-[var(--ink-primary)]">New post</h2>
              <button
                type="button"
                onClick={() => setShowCompose(false)}
                className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <input
              type="text"
              placeholder="Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="input-surface"
            />

            <div className="flex items-center gap-2">
              {(['questions', 'tips', 'support'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNewCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg border text-xs capitalize ${
                    newCategory === cat
                      ? 'bg-[var(--bg-raised)] border-[color:var(--accent)] text-[var(--ink-primary)]'
                      : 'bg-[var(--bg-deep)] border-[color:var(--hairline)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <textarea
              rows={4}
              placeholder="Share a question or experience"
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="input-surface resize-none"
            />

            <label className="flex items-center gap-2 text-xs text-[var(--ink-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
              />
              <span>Post anonymously</span>
            </label>

            <button
              type="button"
              onClick={handlePublish}
              disabled={isPublishing}
              className="btn-primary w-full disabled:opacity-50"
            >
              {isPublishing ? 'Publishing...' : 'Publish post'}
            </button>
          </div>
        </div>
      )}
    </AppShell>
  )
}
