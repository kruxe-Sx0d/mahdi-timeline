import { ArrowLeft, BookOpen } from 'lucide-react'
import { Link } from 'react-router'

import { articleById } from '../data/index'
import { learningPath } from '../lib/learningPath'
import { formatCount } from '../utils/dateUtils'

/**
 * The seven-step course list. The main link opens the lesson; the article links
 * are offered as further reading for the same topic.
 */
export function LearningPath({ compact = false }: { compact?: boolean }) {
  const steps = compact ? learningPath.slice(0, 4) : learningPath

  return (
    <ol className="flex flex-col gap-3 sm:gap-4">
      {steps.map((step, index) => (
        <li key={step.stepId}>
          <div className="glass rounded-lg p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span
                aria-hidden
                className="numeric mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent-wash text-2xs text-accent-strong"
              >
                {formatCount(index + 1)}
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-ink">
                  <Link
                    to={`/learn/steps/${step.stepId}`}
                    className="underline-offset-4 hover:text-accent-strong hover:underline"
                  >
                    {step.title}
                  </Link>
                </h3>
                <p className="mt-1.5 text-sm leading-loose text-muted">{step.description}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 ps-10">
              <Link
                to={`/learn/steps/${step.stepId}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-accent-strong underline-offset-4 hover:underline"
              >
                <BookOpen className="size-3" aria-hidden />
                خواندن گام {formatCount(index + 1)}
                <ArrowLeft className="size-3" aria-hidden />
              </Link>
              {step.articleIds.map((id) => {
                const article = articleById.get(id)
                if (!article) return null
                return (
                  <Link
                    key={id}
                    to={`/learn/${id}`}
                    className="text-xs text-muted underline-offset-4 hover:text-accent-strong hover:underline"
                  >
                    {article.title}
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
