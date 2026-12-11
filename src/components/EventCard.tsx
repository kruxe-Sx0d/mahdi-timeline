import { ArrowLeft, BookOpen, Star } from 'lucide-react'
import { Link } from 'react-router'

import { categoryById } from '../data/index'
import { categoryColor } from '../lib/categoryColors'
import { formatDate } from '../utils/dateUtils'
import { ConfidenceBadge, ReliabilityBadge } from './Badge'

import type { HistoricalEvent } from '../types/event'

export function EventCard({ event, order }: { event: HistoricalEvent; order?: number }) {
  const category = categoryById.get(event.category)
  const lessonCount = event.relatedLessons?.length ?? 0

  return (
    <article>
      <Link
        to={`/timeline/${event.id}`}
        className="glass group block rounded-lg p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-surface-2/80 sm:p-6"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {typeof order === 'number' && (
            <span className="numeric text-2xs text-subtle" aria-hidden>
              {String(order).padStart(2, '0')}
            </span>
          )}
          <span className="numeric text-sm font-medium text-accent-strong">{formatDate(event.dates)}</span>
          <span aria-hidden className="h-3 w-px bg-line" />
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <span
              aria-hidden
              className="size-1.5 rounded-full"
              style={{ background: categoryColor(event.category) }}
            />
            {category?.title ?? 'دسته‌بندی‌نشده'}
          </span>
          {event.featured && (
            <span className="inline-flex items-center gap-1 rounded-pill border border-gold-line/70 bg-gold/10 px-2 py-0.5 text-2xs text-gold-strong">
              <Star className="size-3" aria-hidden />
              نقطه عطف
            </span>
          )}
        </div>

        <h3 className="mt-2.5 text-lg leading-snug font-bold text-ink transition-colors group-hover:text-accent-strong">
          {event.title}
        </h3>
        {event.englishTitle && (
          <p className="mt-1 font-latin text-xs text-subtle" dir="ltr">
            {event.englishTitle}
          </p>
        )}
        <p className="mt-2.5 line-clamp-3 text-sm leading-loose text-muted">{event.summary}</p>

        {event.image && (
          <img
            src={event.image.src}
            alt={event.image.alt}
            loading="lazy"
            decoding="async"
            width={640}
            height={360}
            className="mt-4 aspect-[16/9] w-full rounded-md border border-line/60 object-cover"
          />
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {event.dateReliability !== 'exact' && <ReliabilityBadge value={event.dateReliability} />}
          <ConfidenceBadge value={event.confidence} />
          {lessonCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-pill border border-accent/30 px-2 py-0.5 text-2xs text-accent-strong">
              <BookOpen className="size-3" aria-hidden />
              <span className="numeric">{lessonCount.toLocaleString('fa-IR')}</span> درس مرتبط
            </span>
          )}
          <span className="ms-auto inline-flex items-center gap-1 text-xs text-accent-strong opacity-0 transition-opacity group-hover:opacity-100">
            جزئیات
            <ArrowLeft className="size-3.5" aria-hidden />
          </span>
        </div>
      </Link>
    </article>
  )
}
