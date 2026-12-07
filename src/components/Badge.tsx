import type { ReactNode } from 'react'

import { cx } from '../lib/cx'
import type { Confidence, DateReliability, VerificationStatus } from '../types/common'
import { confidenceLabels, reliabilityLabels, verificationLabels } from '../utils/dateUtils'

type Tone = 'neutral' | 'gold' | 'verified' | 'unverified' | 'disputed'

const tones: Record<Tone, string> = {
  neutral: 'border-line bg-surface-2 text-muted',
  gold: 'border-gold bg-gold-wash text-gold-bright',
  verified: 'border-verified text-verified bg-surface-2',
  unverified: 'border-unverified text-unverified bg-surface-2',
  disputed: 'border-disputed text-disputed bg-surface-2',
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
  const tone: Tone = value === 'exact' ? 'neutral' : value === 'disputed' ? 'disputed' : 'unverified'
  return (
    <Badge tone={tone}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {reliabilityLabels[value]}
    </Badge>
  )
}

export function ConfidenceBadge({ value }: { value: Confidence }) {
  const tone: Tone = value === 'well-documented' ? 'verified' : value === 'disputed' ? 'disputed' : 'neutral'
  return <Badge tone={tone}>{confidenceLabels[value]}</Badge>
}

export function VerificationBadge({ value }: { value: VerificationStatus }) {
  return (
    <Badge tone={value === 'verified' ? 'verified' : 'unverified'}>
      {value === 'verified' ? (
        <svg viewBox="0 0 16 16" className="size-3" aria-hidden fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 8.5 6.5 12 13 4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 16 16" className="size-3" aria-hidden fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M8 3v6.5M8 12.5v.5" strokeLinecap="round" />
        </svg>
      )}
      {verificationLabels[value]}
    </Badge>
  )
}
