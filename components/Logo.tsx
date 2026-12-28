'use client'

interface LogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
  className?: string
}

export default function Logo({ size = 'md', showText = true, className = '' }: LogoProps) {
  const markSizes = {
    sm: 24,
    md: 32,
    lg: 40,
  }

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  }

  const px = markSizes[size]

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="16"
          cy="16"
          r="13.5"
          stroke="var(--hairline-strong)"
          strokeWidth="1.5"
        />
        <path
          d="M16 7.5C12.5 12.1 10.5 15.1 10.5 18.4C10.5 21.5 12.96 24 16 24C19.04 24 21.5 21.5 21.5 18.4C21.5 15.1 19.5 12.1 16 7.5Z"
          fill="var(--accent)"
        />
      </svg>
      {showText && (
        <span
          className={`${textSizes[size]} font-medium tracking-tight text-[var(--ink-primary)] whitespace-nowrap`}
        >
          Rakt Rahasya
        </span>
      )}
    </div>
  )
}
