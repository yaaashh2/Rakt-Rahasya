'use client'

import { useState } from 'react'
import { Check, Heart, MessageCircle, Plus, Search, Shield, X } from 'lucide-react'
import toast from 'react-hot-toast'
import AppShell from '@/components/AppShell'

interface PostItem {
  id: number
  title: string
  content: string
  category: 'questions' | 'tips' | 'support'
  author: string
  isAnonymous: boolean
  likes: number
  comments: number
  timeAgo: string
  tags: string[]
  isVerified: boolean
}

const initialPosts: PostItem[] = [
  {
    id: 1,
    title: 'First time using a menstrual cup — practical tips',
    content:
      'I just switched to a menstrual cup this cycle and would love practical advice on folding techniques and sterilization.',
    category: 'questions',
    author: 'Anonymous Member',
    isAnonymous: true,
    likes: 24,
    comments: 8,
    timeAgo: '2h ago',
    tags: ['menstrual cup', 'tips'],
    isVerified: false,
  },
  {
    id: 2,
    title: 'Heat therapy and gentle yoga for period cramps',
    content:
      'Using a warm compress for twenty minutes alongside slow hip stretches noticeably eased day-one cramping.',
    category: 'tips',
    author: 'Wellness Advocate',
    isAnonymous: false,
    likes: 45,
    comments: 12,
    timeAgo: '5h ago',
    tags: ['cramps', 'self-care'],
    isVerified: true,
  },
  {
    id: 3,
    title: 'Navigating irregular cycle intervals',
    content:
      'My cycles have varied by a week over the last six months. Sharing how tracking sleep and stress helped before seeing a clinician.',
    category: 'support',
    author: 'Anonymous Member',
    isAnonymous: true,
    likes: 18,
    comments: 15,
    timeAgo: '1d ago',
    tags: ['irregular cycles', 'support'],
    isVerified: false,
  },
  {
    id: 4,
    title: 'Comparing reusable pads, cups, and period underwear',
    content:
      'Notes after a full year testing reusable options across heavy and light days, focusing on comfort and wash routines.',
    category: 'tips',
    author: 'Sustainability Lead',
    isAnonymous: false,
    likes: 67,
    comments: 23,
    timeAgo: '2d ago',
    tags: ['sustainable', 'review'],
    isVerified: true,
  },
  {
    id: 5,
    title: 'Preparing questions for a gynecologist visit',
    content:
      'Bringing exported cycle length and flow intensity notes made it much easier to explain severe pain clearly.',
    category: 'questions',
    author: 'Anonymous Member',
    isAnonymous: true,
    likes: 31,
    comments: 19,
    timeAgo: '3d ago',
    tags: ['doctor', 'health'],
    isVerified: false,
  },
]

const tabs = [
  { id: 'all', label: 'All posts' },
  { id: 'questions', label: 'Questions' },
  { id: 'tips', label: 'Tips' },
  { id: 'support', label: 'Support' },
] as const

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState<'all' | 'questions' | 'tips' | 'support'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [posts, setPosts] = useState<PostItem[]>(initialPosts)
  const [showCompose, setShowCompose] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [newCategory, setNewCategory] = useState<'questions' | 'tips' | 'support'>('questions')
  const [anonymous, setAnonymous] = useState(true)

  const filteredPosts = posts.filter((post) => {
    const matchesTab = activeTab === 'all' || post.category === activeTab
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.content.toLowerCase().includes(q) ||
      post.tags.some((t) => t.toLowerCase().includes(q))
    return matchesTab && matchesSearch
  })

  const toggleLike = (id: number) => {
    setPosts((prev) =>
      prev.map((post) => (post.id === id ? { ...post, likes: post.likes + 1 } : post))
    )
  }

  const handlePublish = () => {
    if (!newTitle.trim() || !newContent.trim()) {
      toast.error('Enter both a title and message')
      return
    }
    const created: PostItem = {
      id: Date.now(),
      title: newTitle.trim(),
      content: newContent.trim(),
      category: newCategory,
      author: anonymous ? 'Anonymous Member' : 'Community Member',
      isAnonymous: anonymous,
      likes: 0,
      comments: 0,
      timeAgo: 'Just now',
      tags: [newCategory],
      isVerified: false,
    }
    setPosts((prev) => [created, ...prev])
    setNewTitle('')
    setNewContent('')
    setShowCompose(false)
    toast.success('Post added to feed')
  }

  return (
    <AppShell
      title="Truth Circle"
      subtitle="Moderated peer discussions with optional anonymous posting"
      action={
        <button
          type="button"
          onClick={() => setShowCompose(true)}
          className="btn-primary py-2 px-4 text-xs sm:text-sm"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>New post</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
                strokeWidth={1.5}
              />
              <input
                type="text"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-surface pl-10"
              />
            </div>

            <div className="flex items-center gap-1 bg-[var(--bg-card)] border border-[color:var(--hairline)] p-1 rounded-lg">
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

          {/* Posts Feed */}
          <div className="space-y-3">
            {filteredPosts.map((post) => (
              <article key={post.id} className="card-dark p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[var(--bg-raised)] border border-[color:var(--hairline)] flex items-center justify-center text-xs font-mono text-[var(--ink-primary)] shrink-0">
                      {post.isAnonymous ? 'A' : post.author.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-[var(--ink-primary)] truncate">
                          {post.author}
                        </span>
                        {post.isVerified && (
                          <Check
                            className="w-3.5 h-3.5 text-[var(--positive)] shrink-0"
                            strokeWidth={1.75}
                          />
                        )}
                      </div>
                      <p className="text-xs font-mono text-[var(--ink-muted)]">{post.timeAgo}</p>
                    </div>
                  </div>

                  <span className="px-2.5 py-0.5 rounded-md bg-[var(--bg-raised)] border border-[color:var(--hairline)] text-xs text-[var(--ink-secondary)] capitalize">
                    {post.category}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-medium text-[var(--ink-primary)] mb-1">
                    {post.title}
                  </h3>
                  <p className="text-sm leading-6 text-[var(--ink-secondary)]">{post.content}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[color:var(--hairline)]">
                  <div className="flex items-center gap-4 text-xs text-[var(--ink-muted)] font-mono tabular-nums">
                    <button
                      type="button"
                      onClick={() => toggleLike(post.id)}
                      className="inline-flex items-center gap-1.5 hover:text-[var(--ink-primary)] transition-colors"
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
                      <span
                        key={tag}
                        className="text-[11px] font-mono text-[var(--ink-muted)]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Right Guidelines Panel */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="card-dark space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
              <h2 className="text-sm font-medium text-[var(--ink-primary)]">
                Safe space guidelines
              </h2>
            </div>
            <p className="text-xs leading-5 text-[var(--ink-secondary)]">
              Be kind, respectful, and remember that everyone&apos;s experience is valid. Anonymous posting stays enabled by default for sensitive questions.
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

            <button type="button" onClick={handlePublish} className="btn-primary w-full">
              Publish post
            </button>
          </div>
        </div>
      )}
    </AppShell>
  )
}
