import type { ReactNode } from 'react'

import { cx } from '../lib/cx'
import type { Confidence, DateReliability } from '../types/common'
import { confidenceLabels, reliabilityLabels } from '../utils/dateUtils'

type Tone = 'neutral' | 'accent' | 'positive' | 'warn' | 'dispute'

const tones: Record<Tone, string> = {
  neutral: 'border-line bg-surface-2 text-muted',
  accent: 'border-accent bg-accent-wash text-accent-strong',
  positive: 'border-positive/40 bg-positive/10 text-positive',
  warn: 'border-warn/40 bg-warn/10 text-warn',
  dispute: 'border-dispute/40 bg-dispute/10 text-dispute',
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 text-2xs font-medium leading-none',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function ReliabilityBadge({ value }: { value: DateReliability }) {
  const tone: Tone = value === 'exact' ? 'neutral' : value === 'disputed' ? 'dispute' : 'warn'
  return (
    <Badge tone={tone}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {reliabilityLabels[value]}
    </Badge>
  )
}

export function ConfidenceBadge({ value }: { value: Confidence }) {
  const tone: Tone =
    value === 'well-documented' ? 'positive' : value === 'disputed' ? 'dispute' : 'neutral'
  return <Badge tone={tone}>{confidenceLabels[value]}</Badge>
}

/** Small label used on learning material. */
export function LevelBadge({ level }: { level: 'beginner' | 'intermediate' | 'advanced' }) {
  const tone: Tone = level === 'beginner' ? 'positive' : level === 'intermediate' ? 'accent' : 'neutral'
  const label = level === 'beginner' ? 'مقدماتی' : level === 'intermediate' ? 'متوسط' : 'پیشرفته'
  return <Badge tone={tone}>{label}</Badge>
}
