'use client'

import { useState } from 'react'
import { AlertCircle, Check, FileText, Globe, HeartPulse, MapPin, Phone, Play, Search } from 'lucide-react'
import AppShell from '@/components/AppShell'

const categories = [
  { id: 'all', label: 'All' },
  { id: 'clinic', label: 'Clinics' },
  { id: 'helpline', label: 'Helplines' },
  { id: 'video', label: 'Videos' },
  { id: 'article', label: 'Articles' },
]

const resources = [
  {
    id: 1,
    name: "Women's Health Clinic - Mumbai",
    type: 'clinic',
    description:
      "Comprehensive women's health services including gynecology, family planning, and menstrual health counseling.",
    location: { address: '123 Medical Street, Bandra West, Mumbai - 400050' },
    contact: { phone: '+91-22-2640-1234', website: 'www.womenshealthmumbai.com' },
    category: 'Gynecology',
    isVerified: true,
    rating: 4.8,
  },
  {
    id: 2,
    name: "National Women's Helpline",
    type: 'helpline',
    description: '24/7 confidential helpline for women facing urgent health issues or needing support.',
    contact: { phone: '181' },
    category: 'Support',
    isVerified: true,
    rating: 4.9,
  },
  {
    id: 3,
    name: 'Understanding Your Cycle - Video Guide',
    type: 'video',
    description: "Video guide explaining menstrual phases and when symptoms warrant medical evaluation.",
    contact: { website: 'www.healthytalks.com/cycle-guide' },
    category: 'Education',
    isVerified: true,
    rating: 4.7,
  },
  {
    id: 4,
    name: 'Menstrual Hygiene Best Practices',
    type: 'article',
    description: 'Detailed guide covering hygiene practices, product selection, and daily care.',
    contact: { website: 'www.womenshealthindia.org/hygiene-guide' },
    category: 'Hygiene',
    isVerified: true,
    rating: 4.6,
  },
  {
    id: 5,
    name: "Delhi Women's Health Center",
    type: 'clinic',
    description: 'Specialized clinic offering adolescent health services, cycle evaluation, and counseling.',
    location: { address: '456 Health Avenue, Connaught Place, New Delhi - 110001' },
    contact: { phone: '+91-11-2345-6789' },
    category: 'Adolescent health',
    isVerified: true,
    rating: 4.5,
  },
  {
    id: 6,
    name: 'Mental Health Support Helpline',
    type: 'helpline',
    description: 'Counseling support for premenstrual mood distress, PMS, PMDD, and stress care.',
    contact: { phone: '+91-80-4719-2000' },
    category: 'Mental health',
    isVerified: true,
    rating: 4.8,
  },
]

export default function ResourcesPage() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredResources = resources.filter((resource) => {
    const matchesCategory = activeCategory === 'all' || resource.type === activeCategory
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      !q ||
      resource.name.toLowerCase().includes(q) ||
      resource.description.toLowerCase().includes(q) ||
      resource.category.toLowerCase().includes(q)
    return matchesCategory && matchesSearch
  })

  const getTypeIcon = (type: string) => {
    if (type === 'clinic') return <HeartPulse className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
    if (type === 'helpline') return <Phone className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
    if (type === 'video') return <Play className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
    return <FileText className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
  }

  return (
    <AppShell
      title="Support & resources"
      subtitle="Verified regional clinics, emergency numbers, and care references in India"
    >
      <div className="space-y-6">
        {/* Emergency Banner */}
        <div className="card-dark border-[color:var(--hairline-strong)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-5 h-5 shrink-0 mt-0.5"
              strokeWidth={1.5}
              style={{ color: 'var(--accent)' }}
            />
            <div>
              <h2 className="text-sm font-medium text-[var(--ink-primary)]">Emergency resources</h2>
              <p className="text-xs leading-5 text-[var(--ink-secondary)] mt-0.5">
                If you&apos;re experiencing severe pain, heavy bleeding, or urgent symptoms, contact emergency services right away.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="tel:108"
              className="px-4 py-2 rounded-lg bg-[var(--bg-raised)] border border-[color:var(--hairline)] hover:border-[color:var(--hairline-strong)] text-xs font-mono text-[var(--ink-primary)] inline-flex items-center gap-2"
            >
              <Phone className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
              <span>Emergency · 108</span>
            </a>
            <a
              href="tel:181"
              className="px-4 py-2 rounded-lg bg-[var(--bg-raised)] border border-[color:var(--hairline)] hover:border-[color:var(--hairline-strong)] text-xs font-mono text-[var(--ink-primary)] inline-flex items-center gap-2"
            >
              <Phone className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
              <span>Women&apos;s Helpline · 181</span>
            </a>
          </div>
        </div>

        {/* Search & Filter */}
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

          <div className="flex items-center gap-1 overflow-x-auto bg-[var(--bg-card)] border border-[color:var(--hairline)] p-1 rounded-lg">
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveCategory(category.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors duration-150 ${
                  activeCategory === category.id
                    ? 'bg-[var(--bg-raised)] text-[var(--ink-primary)] border border-[color:var(--hairline-strong)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] border border-transparent'
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        {/* Directory Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResources.map((resource) => (
            <div key={resource.id} className="card-dark p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {getTypeIcon(resource.type)}
                    <h3 className="text-sm font-medium text-[var(--ink-primary)] truncate">
                      {resource.name}
                    </h3>
                    {resource.isVerified && (
                      <Check className="w-3.5 h-3.5 text-[var(--positive)] shrink-0" strokeWidth={1.75} />
                    )}
                  </div>
                  <span className="text-xs font-mono text-[var(--ink-muted)] shrink-0">
                    {resource.category}
                  </span>
                </div>

                <p className="text-xs leading-5 text-[var(--ink-secondary)]">
                  {resource.description}
                </p>

                {resource.location && (
                  <p className="text-xs text-[var(--ink-muted)] flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={1.5} />
                    <span>{resource.location.address}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[color:var(--hairline)]">
                <div className="flex items-center gap-4 text-xs">
                  {resource.contact.phone && (
                    <a
                      href={`tel:${resource.contact.phone}`}
                      className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] hover:underline"
                    >
                      <Phone className="w-3.5 h-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
                      <span>Call</span>
                    </a>
                  )}
                  {resource.contact.website && (
                    <a
                      href={
                        resource.contact.website.startsWith('http')
                          ? resource.contact.website
                          : `https://${resource.contact.website}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] hover:underline"
                    >
                      <Globe className="w-3.5 h-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
                      <span>Website</span>
                    </a>
                  )}
                </div>

                <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                  Rating {resource.rating}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  )
}
