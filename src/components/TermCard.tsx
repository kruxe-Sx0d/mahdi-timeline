import { lazy, Suspense } from 'react'
import { Link } from 'react-router'

import type { GlossaryTerm } from '../types/content'
import { articleById, termById } from '../data/index'

/** Lazy so the course lesson data stays out of the glossary chunk. */
const RelatedLessonLinks = lazy(() => import('./RelatedLessonLinks'))

export function TermCard({ term }: { term: GlossaryTerm }) {
  return (
    <article id={`term-${term.id}`} className="glass scroll-mt-24 rounded-lg p-5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-lg font-bold text-ink">{term.term}</h3>
        {term.englishTerm && (
          <span className="font-latin text-2xs text-subtle" dir="ltr">
            {term.englishTerm}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm leading-loose text-ink-2">{term.definition}</p>
      <p className="mt-2 text-sm leading-loose text-muted">{term.historicalContext}</p>

      {term.relatedTerms.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-2xs text-subtle">واژه‌های مرتبط:</span>
          {term.relatedTerms.map((id) => {
            const related = termById.get(id)
            if (!related) return null
            return (
              <Link
                key={id}
                to={`/glossary#term-${id}`}
                className="rounded-pill border border-line px-2 py-0.5 text-2xs text-muted transition-colors hover:border-accent/50 hover:text-accent-strong"
              >
                {related.term}
              </Link>
            )
          })}
        </div>
      )}

      {term.relatedLessons && term.relatedLessons.length > 0 && (
        <Suspense fallback={null}>
          <RelatedLessonLinks links={term.relatedLessons} />
        </Suspense>
      )}

      {term.relatedArticles.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-line/70 pt-3 text-xs">
          {term.relatedArticles.slice(0, 2).map((id) => {
            const article = articleById.get(id)
            if (!article) return null
            return (
              <Link
                key={id}
                to={`/learn/${id}`}
                className="text-accent-strong underline-offset-4 hover:underline"
              >
                {article.title}
              </Link>
            )
          })}
        </div>
      )}
    </article>
  )
}
