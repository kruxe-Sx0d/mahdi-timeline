import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

import { articleById } from '../data/index'
import { learningPath } from '../lib/learningPath'
import { formatCount } from '../utils/dateUtils'

/**
 * A numbered reading path. Each step links to one or more articles so the
 * reader always knows what to read next.
 */
export function LearningPath({ compact = false }: { compact?: boolean }) {
  const steps = compact ? learningPath.slice(0, 4) : learningPath

  return (
    <ol className="flex flex-col gap-3 sm:gap-4">
      {steps.map((step, index) => (
        <li key={step.title}>
          <div className="glass rounded-lg p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span
                aria-hidden
                className="numeric mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent-wash text-2xs text-accent-strong"
              >
                {formatCount(index + 1)}
              </span>
              <h3 className="text-base font-bold text-ink">{step.title}</h3>
            </div>
            <p className="mt-1.5 text-sm leading-loose text-muted">{step.description}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
              {step.articleIds.map((id) => {
                const article = articleById.get(id)
                if (!article) return null
                return (
                  <Link
                    key={id}
                    to={`/learn/${id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent-strong underline-offset-4 hover:underline"
                  >
                    {article.title}
                    <ArrowLeft className="size-3" aria-hidden />
                  </Link>
                )
              })}
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}
