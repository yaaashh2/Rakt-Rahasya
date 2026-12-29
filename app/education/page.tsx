'use client'

import { useState } from 'react'
import {
  Activity,
  Award,
  BookOpen,
  Clock,
  Droplets,
  FileText,
  Leaf,
  Moon,
  Play,
  Search,
  Shield,
  X,
} from 'lucide-react'
import AppShell from '@/components/AppShell'

const categories = [
  { id: 'all', label: 'All' },
  { id: 'hygiene', label: 'Hygiene' },
  { id: 'products', label: 'Products' },
  { id: 'nutrition', label: 'Nutrition' },
  { id: 'stigma', label: 'Awareness' },
  { id: 'health', label: 'Health' },
]

const educationModules = [
  {
    id: 1,
    title: 'Menstrual hygiene fundamentals',
    description:
      'Daily practices for safe product changing intervals, washing habits, and preventing discomfort.',
    category: 'hygiene',
    difficulty: 'Beginner',
    estimatedTime: 5,
    type: 'article',
    takeaways: [
      'Replace pads or empty cups cleanly every 4–8 hours depending on flow',
      'Wash gently with plain water and breathable cotton undergarments',
      'Wash hands with soap before and after every change',
    ],
  },
  {
    id: 2,
    title: 'Sustainable period products',
    description:
      'Practical comparison of reusable cloth pads, silicone menstrual cups, and period underwear.',
    category: 'products',
    difficulty: 'Beginner',
    estimatedTime: 8,
    type: 'interactive',
    takeaways: [
      'Medical-grade silicone cups can last years when sanitized between cycles',
      'Reusable pads work cleanly for light-to-medium flow when rinsed promptly',
    ],
  },
  {
    id: 3,
    title: 'Cycle-aware nutrition',
    description:
      'Iron-rich foods, hydration, and light meals that support energy through menstrual and luteal phases.',
    category: 'nutrition',
    difficulty: 'Intermediate',
    estimatedTime: 10,
    type: 'article',
    takeaways: [
      'Pair plant iron sources like spinach or lentils with vitamin C for absorption',
      'Warm herbal teas and magnesium-rich foods can soften mild cramps',
    ],
  },
  {
    id: 4,
    title: 'Challenging menstrual stigma',
    description:
      'Fact-based communication strategies for schools, families, and open peer conversations.',
    category: 'stigma',
    difficulty: 'Beginner',
    estimatedTime: 6,
    type: 'video',
    takeaways: [
      'Use direct anatomical language to normalize everyday care needs',
      'Keep emergency supplies visible and accessible in shared spaces',
    ],
  },
  {
    id: 5,
    title: 'Reading cycle length changes',
    description:
      'How to interpret cycle variation, ovulatory signals, and when to consult a healthcare clinician.',
    category: 'health',
    difficulty: 'Intermediate',
    estimatedTime: 12,
    type: 'interactive',
    takeaways: [
      'Healthy adult cycles commonly span 21 to 35 days with natural variance',
      'Consult a clinician if heavy bleeding persists or cycles stop suddenly',
    ],
  },
  {
    id: 6,
    title: 'Managing premenstrual symptoms',
    description:
      'Structured sleep, gentle movement, and warm compresses for soothing late-luteal discomfort.',
    category: 'health',
    difficulty: 'Beginner',
    estimatedTime: 7,
    type: 'article',
    takeaways: [
      'Consistent sleep timing helps regulate premenstrual fatigue',
      'Log symptoms across two cycles to spot repeatable patterns early',
    ],
  },
]

export default function EducationPage() {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [openModuleId, setOpenModuleId] = useState<number | null>(null)

  const filteredModules = educationModules.filter((mod) => {
    const matchesCategory = activeCategory === 'all' || mod.category === activeCategory
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      !q || mod.title.toLowerCase().includes(q) || mod.description.toLowerCase().includes(q)
    return matchesCategory && matchesSearch
  })

  const openModule = educationModules.find((m) => m.id === openModuleId)

  const getTypeIcon = (type: string) => {
    if (type === 'video') return <Play className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
    if (type === 'interactive')
      return <Award className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
    return <FileText className="w-4 h-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
  }

  return (
    <AppShell
      title="Education hub"
      subtitle="Clear menstrual health guides, hygiene essentials, and practical takeaways"
    >
      <div className="space-y-6">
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

        {/* Featured Guide */}
        <div className="card-dark flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[color:var(--hairline-strong)]">
          <div className="space-y-1.5 max-w-2xl">
            <span className="text-xs font-mono text-[var(--accent)]">Featured guide</span>
            <h2 className="text-lg font-medium text-[var(--ink-primary)]">
              Menstrual health 101
            </h2>
            <p className="text-sm text-[var(--ink-secondary)]">
              A structured walkthrough covering cycle phases, healthy flow expectations, and everyday care basics.
            </p>
            <div className="flex items-center gap-4 text-xs font-mono text-[var(--ink-muted)] pt-1">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                15 min
              </span>
              <span>Beginner</span>
              <span>Interactive</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpenModuleId(1)}
            className="btn-primary shrink-0"
          >
            <BookOpen className="w-4 h-4" strokeWidth={1.5} />
            <span>Open guide</span>
          </button>
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredModules.map((mod) => (
            <div
              key={mod.id}
              onClick={() => setOpenModuleId(mod.id)}
              className="card-dark p-5 flex flex-col justify-between gap-4 cursor-pointer hover:border-[color:var(--hairline-strong)] transition-colors duration-150"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[var(--ink-muted)] capitalize">
                    {mod.category}
                  </span>
                  {getTypeIcon(mod.type)}
                </div>
                <h3 className="text-base font-medium text-[var(--ink-primary)]">{mod.title}</h3>
                <p className="text-xs leading-5 text-[var(--ink-secondary)]">{mod.description}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[color:var(--hairline)] text-xs font-mono text-[var(--ink-muted)]">
                <span>
                  {mod.estimatedTime} min · {mod.difficulty}
                </span>
                <span className="text-[var(--ink-primary)] font-sans font-medium">Read</span>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Reference Row */}
        <div className="card-dark space-y-4">
          <h3 className="text-base font-medium text-[var(--ink-primary)]">Daily care basics</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { icon: Droplets, tip: 'Hydration', text: 'Keep fluids steady to ease bloating' },
              { icon: Activity, tip: 'Light movement', text: 'Walking or stretches relax tension' },
              { icon: Leaf, tip: 'Iron & nutrition', text: 'Include iron-rich meals during flow' },
              { icon: Moon, tip: 'Consistent rest', text: 'Aim for steady sleep before flow starts' },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.tip}
                  className="p-3.5 rounded-lg bg-[var(--bg-deep)] border border-[color:var(--hairline)] flex items-start gap-2.5"
                >
                  <Icon className="w-4 h-4 text-[var(--ink-muted)] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-xs font-medium text-[var(--ink-primary)]">{item.tip}</p>
                    <p className="text-xs text-[var(--ink-muted)] mt-0.5">{item.text}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {openModule && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setOpenModuleId(null)}
        >
          <div
            className="card-dark max-w-lg w-full p-6 space-y-4 border-[color:var(--hairline-strong)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[var(--ink-muted)] capitalize">
                  {openModule.category} · {openModule.estimatedTime} min read
                </p>
                <h2 className="text-lg font-medium text-[var(--ink-primary)] mt-1">
                  {openModule.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpenModuleId(null)}
                className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <p className="text-sm leading-6 text-[var(--ink-secondary)]">
              {openModule.description}
            </p>

            <div className="space-y-2 pt-2 border-t border-[color:var(--hairline)]">
              <p className="text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[var(--ink-muted)]" strokeWidth={1.5} />
                Key takeaways
              </p>
              <ul className="space-y-2">
                {openModule.takeaways.map((point) => (
                  <li
                    key={point}
                    className="text-xs leading-5 text-[var(--ink-secondary)] p-2.5 rounded-lg bg-[var(--bg-deep)] border border-[color:var(--hairline)]"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setOpenModuleId(null)}
              className="btn-secondary w-full"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </AppShell>
  )
}
