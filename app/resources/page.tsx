'use client'

import { useState } from 'react'
import { AlertCircle, Check, FileText, Globe, Phone, Search } from 'lucide-react'
import AppShell from '@/components/AppShell'

const categories = [
  { id: 'all', label: 'All' },
  { id: 'global', label: 'Global guides' },
  { id: 'helpline', label: 'Helplines' },
]

const resources = [
  {
    id: 1,
    name: 'NHS — Periods & Cycle Health',
    type: 'global',
    region: 'Global (UK NHS)',
    description:
      'Plain-language medical reference covering normal cycle patterns, heavy bleeding, irregular periods, pain relief, and when to see a clinician.',
    contact: { website: 'https://www.nhs.uk/conditions/periods/' },
    category: 'Clinical guide',
    isVerified: true,
  },
  {
    id: 2,
    name: 'ACOG — Painful Periods (Dysmenorrhea)',
    type: 'global',
    region: 'Global (US ACOG)',
    description:
      'Evidence-based FAQ from the American College of Obstetricians and Gynecologists on causes, warning signs, and treatment options for period pain.',
    contact: { website: 'https://www.acog.org/womens-health/faqs/painful-periods' },
    category: 'Gynecology',
    isVerified: true,
  },
  {
    id: 3,
    name: 'World Health Organization (WHO)',
    type: 'global',
    region: 'Worldwide',
    description:
      'Global public health guidance, research, and sexual & reproductive health resources across the life course.',
    contact: { website: 'https://www.who.int/' },
    category: 'Public health',
    isVerified: true,
  },
  {
    id: 4,
    name: 'UNICEF — Menstrual Health & Hygiene',
    type: 'global',
    region: 'Worldwide',
    description:
      'Global education initiatives, hygiene standards, and adolescent menstrual health programs.',
    contact: { website: 'https://www.unicef.org/' },
    category: 'Hygiene',
    isVerified: true,
  },
  {
    id: 5,
    name: 'International Emergency Number (112)',
    type: 'helpline',
    region: 'EU, India & many regions',
    description:
      'Use 112 (or your country’s local emergency number such as 911 in North America or 999 in the UK) for urgent medical emergencies.',
    contact: { phone: '112' },
    category: 'Emergency',
    isVerified: true,
  },
  {
    id: 6,
    name: "Women's Helpline — India (181)",
    type: 'helpline',
    region: 'India',
    description:
      '24/7 confidential helpline in India for women seeking emergency assistance or support services.',
    contact: { phone: '181' },
    category: 'Support',
    isVerified: true,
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
      resource.region.toLowerCase().includes(q) ||
      resource.category.toLowerCase().includes(q)
    return matchesCategory && matchesSearch
  })

  return (
    <AppShell
      title="Support & resources"
      subtitle="Trusted global health guides and emergency support references"
    >
      <div className="space-y-6">
        <div className="card-dark border-[color:var(--hairline-strong)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-5 h-5 shrink-0 mt-0.5"
              strokeWidth={1.5}
              style={{ color: 'var(--accent)' }}
            />
            <div>
              <h2 className="text-sm font-medium text-[var(--ink-primary)]">Urgent symptoms</h2>
              <p className="text-xs leading-5 text-[var(--ink-secondary)] mt-0.5">
                If you experience severe pain, soaking through a pad or tampon every hour, fainting, or fever, contact your local emergency number right away.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="tel:112"
              className="px-4 py-2 rounded-lg bg-[var(--bg-raised)] border border-[color:var(--hairline)] hover:border-[color:var(--hairline-strong)] text-xs font-mono text-[var(--ink-primary)] inline-flex items-center gap-2"
            >
              <Phone className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
              <span>Emergency · 112</span>
            </a>
            <a
              href="tel:181"
              className="px-4 py-2 rounded-lg bg-[var(--bg-raised)] border border-[color:var(--hairline)] hover:border-[color:var(--hairline-strong)] text-xs font-mono text-[var(--ink-primary)] inline-flex items-center gap-2"
            >
              <Phone className="w-3.5 h-3.5 text-[var(--accent)]" strokeWidth={1.5} />
              <span>India Women&apos;s Helpline · 181</span>
            </a>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2"
              strokeWidth={1.5}
            />
            <input
              type="text"
              placeholder="Search guides or regions"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-surface pl-10"
            />
          </div>

          <div className="flex items-center gap-1 overflow-x-auto max-w-full min-w-0 bg-[var(--bg-card)] border border-[color:var(--hairline)] p-1 rounded-lg">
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResources.map((resource) => (
            <div key={resource.id} className="card-dark p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    {resource.type === 'helpline' ? (
                      <Phone className="w-4 h-4 text-[var(--ink-muted)] shrink-0" strokeWidth={1.5} />
                    ) : (
                      <FileText className="w-4 h-4 text-[var(--ink-muted)] shrink-0" strokeWidth={1.5} />
                    )}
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
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[color:var(--hairline)]">
                <div className="flex items-center gap-4 text-xs">
                  {resource.contact.phone && (
                    <a
                      href={`tel:${resource.contact.phone}`}
                      className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] hover:underline"
                    >
                      <Phone className="w-3.5 h-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
                      <span>Call {resource.contact.phone}</span>
                    </a>
                  )}
                  {resource.contact.website && (
                    <a
                      href={resource.contact.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] hover:underline"
                    >
                      <Globe className="w-3.5 h-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
                      <span>Open guide</span>
                    </a>
                  )}
                </div>

                <span className="text-xs font-mono text-[var(--ink-muted)]">{resource.region}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  )
}
