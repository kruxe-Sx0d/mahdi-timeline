import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

import { categoryById } from '../data/index'
import { formatDate } from '../utils/dateUtils'
import { ConfidenceBadge, ReliabilityBadge, VerificationBadge } from './Badge'

import type { HistoricalEvent } from '../types/event'

export function EventCard({ event, order }: { event: HistoricalEvent; order?: number }) {
  const category = categoryById.get(event.category)

  return (
    <article>
      <Link
        to={`/timeline/${event.id}`}
        className="group block rounded-lg border border-line bg-surface p-5 shadow-card transition-colors hover:border-line-strong hover:bg-surface-2 sm:p-6"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {typeof order === 'number' && (
            <span className="numeric text-2xs text-subtle" aria-hidden>
              {String(order).padStart(2, '0')}
            </span>
          )}
          <span className="numeric text-sm font-medium text-gold-bright">{formatDate(event.dates)}</span>
          <span aria-hidden className="h-3 w-px bg-line" />
          <span className="text-xs text-muted">{category?.title ?? 'دسته‌بندی‌نشده'}</span>
        </div>

        <h3 className="mt-2.5 text-lg leading-snug font-bold text-ink transition-colors group-hover:text-gold-bright">
          {event.title}
        </h3>
        {event.englishTitle && (
          <p className="mt-1 font-latin text-xs text-subtle" dir="ltr">
            {event.englishTitle}
          </p>
        )}
        <p className="mt-2.5 line-clamp-3 text-sm leading-loose text-muted">{event.summary}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {event.dateReliability !== 'exact' && <ReliabilityBadge value={event.dateReliability} />}
          <ConfidenceBadge value={event.confidence} />
          {event.verificationStatus === 'needs_verification' && (
            <VerificationBadge value={event.verificationStatus} />
          )}
          <span className="ms-auto inline-flex items-center gap-1 text-xs text-gold-bright opacity-0 transition-opacity group-hover:opacity-100">
            جزئیات
            <ArrowLeft className="size-3.5" aria-hidden />
          </span>
        </div>
      </Link>
    </article>
  )
}
