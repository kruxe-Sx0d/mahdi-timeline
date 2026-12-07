import { Link } from 'react-router'

import type { HistoricalFact } from '../types/content'

export function FactCard({ fact }: { fact: HistoricalFact }) {
  return (
    <article className="glass flex h-full flex-col rounded-lg p-5 sm:p-6">
      <h3 className="text-base leading-snug font-bold text-ink">{fact.title}</h3>
      <p className="mt-3 text-sm leading-loose text-muted">{fact.content}</p>
      {fact.relatedEvents.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line/70 pt-4 text-xs">
          <Link
            to={`/timeline/${fact.relatedEvents[0]}`}
            className="text-accent-strong underline-offset-4 hover:underline"
          >
            رویداد مرتبط در گاه‌شمار
          </Link>
          {fact.relatedArticles[0] && (
            <Link
              to={`/learn/${fact.relatedArticles[0]}`}
              className="text-muted underline-offset-4 hover:text-ink hover:underline"
            >
              مقاله مرتبط
            </Link>
          )}
        </div>
      )}
    </article>
  )
}
