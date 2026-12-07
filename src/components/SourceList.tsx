import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router'

import { eventsForSource, sourceById } from '../data/index'
import type { SourceType } from '../types/common'
import type { Source } from '../types/source'
import { formatCount } from '../utils/dateUtils'
import { Badge, VerificationBadge } from './Badge'

export const sourceTypeLabels: Record<SourceType, string> = {
  primary: 'منبع نخستین',
  classical: 'اثر کلامی کلاسیک',
  academic: 'پژوهش دانشگاهی',
  encyclopedia: 'دانشنامه',
}

export const sourceTypeDescriptions: Record<SourceType, string> = {
  primary:
    'منابع کهن نزدیک به رویدادها: کتاب‌های فرقه‌نگاری و مجموعه‌های حدیثی سده‌های سوم و چهارم قمری.',
  classical: 'آثار کلامی و فقهی سده‌های چهارم تا یازدهم که آموزه غیبت را صورت‌بندی کردند.',
  academic: 'پژوهش‌های دانشگاهی معاصر درباره تاریخ تشیع و مهدویت.',
  encyclopedia: 'مدخل‌های دانشنامه‌ای با ارجاع کتاب‌شناختی و ویرایش مشخص.',
}

export function SourceItem({ source, showEvents = true }: { source: Source; showEvents?: boolean }) {
  const related = showEvents ? eventsForSource(source.id) : []

  return (
    <article
      id={`source-${source.id}`}
      className="scroll-mt-24 rounded-lg border border-line bg-surface p-5 shadow-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base leading-snug font-bold text-ink">{source.title}</h3>
          <p className="mt-1 text-sm text-muted">{source.author}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="gold">{sourceTypeLabels[source.type]}</Badge>
          <VerificationBadge value={source.verificationStatus} />
        </div>
      </div>

      {source.publication && (
        <p className="mt-3 text-xs leading-relaxed text-subtle">{source.publication}</p>
      )}

      <p className="mt-3 text-sm leading-loose text-ink-2">{source.scope}</p>

      {source.verificationStatus === 'needs_verification' && source.verificationNote && (
        <p className="mt-3 rounded-sm border border-unverified bg-surface-2 p-3 text-xs leading-relaxed text-unverified">
          {source.verificationNote}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        {source.url ? (
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-gold-bright underline-offset-4 hover:underline"
            dir="ltr"
          >
            <ExternalLink className="size-3.5 shrink-0" aria-hidden />
            {new URL(source.url).hostname}
          </a>
        ) : (
          <span className="text-subtle">نسخه آنلاین بازبینی‌شده‌ای ثبت نشده است</span>
        )}
        {showEvents && related.length > 0 && (
          <span className="text-subtle">
            ارجاع در <span className="numeric text-ink-2">{formatCount(related.length)}</span> رویداد
          </span>
        )}
      </div>

      {related.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
          {related.map((event) => (
            <li key={event.id}>
              <Link
                to={`/timeline/${event.id}`}
                className="text-xs text-muted underline-offset-4 hover:text-gold-bright hover:underline"
              >
                {event.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

export function SourceList({ sourceIds }: { sourceIds: string[] }) {
  const resolved = sourceIds
    .map((id) => sourceById.get(id))
    .filter((source): source is Source => Boolean(source))

  if (resolved.length === 0) return null

  return (
    <div className="flex flex-col gap-3">
      {resolved.map((source) => (
        <SourceItem key={source.id} source={source} showEvents={false} />
      ))}
    </div>
  )
}
