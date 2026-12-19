import { ExternalLink } from 'lucide-react'
import { Link } from 'react-router'

import { eventsForSource, sourceById } from '../data/index'
import type { SourceType } from '../types/common'
import type { Source } from '../types/source'
import { formatCount } from '../utils/dateUtils'
import { Badge } from './Badge'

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
  encyclopedia: 'مدخل‌های دانشنامه‌ای تخصصی و عمومی درباره اشخاص، رویدادها و مفهوم‌ها.',
}

/** Links from one source record to other parts of the archive, built from data. */
export interface SourceRelations {
  articles: { id: string; title: string }[]
  lessons: { courseId: string; id: string; title: string }[]
  terms: { id: string; term: string }[]
  people: { id: string; name: string }[]
  places: { id: string; name: string }[]
}

export function SourceItem({
  source,
  showEvents = true,
  related,
}: {
  source: Source
  showEvents?: boolean
  related?: SourceRelations
}) {
  const relatedEvents = showEvents ? eventsForSource(source.id) : []
  const relationGroups = [
    {
      label: 'مقاله‌ها',
      items: (related?.articles ?? []).map((item) => ({
        key: item.id,
        to: `/learn/${item.id}`,
        label: item.title,
      })),
    },
    {
      label: 'درس‌ها',
      items: (related?.lessons ?? []).map((item) => ({
        key: `${item.courseId}-${item.id}`,
        to: `/learn/${item.courseId}/${item.id}`,
        label: item.title,
      })),
    },
    {
      label: 'واژه‌های واژه‌نامه',
      items: (related?.terms ?? []).map((item) => ({
        key: item.id,
        to: `/glossary#term-${item.id}`,
        label: item.term,
      })),
    },
    {
      label: 'شخصیت‌ها',
      items: (related?.people ?? []).map((item) => ({
        key: item.id,
        to: `/timeline?person=${item.id}`,
        label: item.name,
      })),
    },
    {
      label: 'مکان‌ها',
      items: (related?.places ?? []).map((item) => ({
        key: item.id,
        to: `/timeline?place=${item.id}`,
        label: item.name,
      })),
    },
  ].filter((group) => group.items.length > 0)

  return (
    <article id={`source-${source.id}`} className="glass scroll-mt-24 rounded-lg p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base leading-snug font-bold text-ink">{source.title}</h3>
          <p className="mt-1 text-sm text-muted">{source.author}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">{sourceTypeLabels[source.type]}</Badge>
        </div>
      </div>

      {source.publication && (
        <p className="mt-3 text-xs leading-relaxed text-subtle">{source.publication}</p>
      )}

      <p className="mt-3 text-sm leading-loose text-ink-2">{source.scope}</p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        {source.url ? (
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-accent-strong underline-offset-4 hover:underline"
            dir="ltr"
          >
            <ExternalLink className="size-3.5 shrink-0" aria-hidden />
            {new URL(source.url).hostname}
          </a>
        ) : (
          <span className="text-subtle">نسخه آنلاین در این کتاب‌شناسی ثبت نشده است</span>
        )}
        {showEvents && relatedEvents.length > 0 && (
          <span className="text-subtle">
            ارجاع در <span className="numeric text-ink-2">{formatCount(relatedEvents.length)}</span> رویداد
          </span>
        )}
      </div>

      {relatedEvents.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
          {relatedEvents.map((event) => (
            <li key={event.id}>
              <Link
                to={`/timeline/${event.id}`}
                className="text-xs text-muted underline-offset-4 hover:text-accent-strong hover:underline"
              >
                {event.title}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {relationGroups.length > 0 && (
        <details className="mt-3 rounded-sm border border-line/60 px-3 py-2 text-xs text-muted">
          <summary className="cursor-pointer text-subtle">پیوند به مقاله‌ها، درس‌ها و مدخل‌های مرتبط</summary>
          <div className="mt-2 flex flex-col gap-2">
            {relationGroups.map((group) => (
              <div key={group.label}>
                <p className="text-2xs font-medium text-subtle">{group.label}</p>
                <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1.5">
                  {group.items.map((item) => (
                    <li key={item.key}>
                      <Link
                        to={item.to}
                        className="text-muted underline-offset-4 hover:text-accent-strong hover:underline"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </details>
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
