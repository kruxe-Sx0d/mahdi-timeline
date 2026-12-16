import { ArrowLeft, Clock, Flame, Hourglass, Landmark, Shield } from 'lucide-react'
import { Link } from 'react-router'

import type { HorizonArticle, HorizonAxis, HorizonAxisId } from '../types/horizon'
import { formatCount } from '../utils/dateUtils'
import { horizonReadingTime } from '../utils/readingTime'

type Icon = typeof Landmark

interface AxisVisual {
  icon: Icon
  /** Pill styles for axis labels (static classes so Tailwind keeps them). */
  badge: string
  /** Accent hairline for the axis group. */
  bar: string
  /** Icon frame in the axis heading. */
  iconWrap: string
}

export const axisVisuals: Record<HorizonAxisId, AxisVisual> = {
  civilization: {
    icon: Landmark,
    badge: 'border-accent/40 bg-accent-wash text-accent-strong',
    bar: 'bg-accent',
    iconWrap: 'border-accent/40 bg-accent-wash text-accent',
  },
  revolution: {
    icon: Flame,
    badge: 'border-gold-line bg-gold-wash text-gold-strong',
    bar: 'bg-gold',
    iconWrap: 'border-gold-line bg-gold-wash text-gold',
  },
  resistance: {
    icon: Shield,
    badge: 'border-chart-3/45 bg-chart-3/10 text-chart-3',
    bar: 'bg-chart-3',
    iconWrap: 'border-chart-3/45 bg-chart-3/10 text-chart-3',
  },
  expectation: {
    icon: Hourglass,
    badge: 'border-chart-5/45 bg-chart-5/10 text-chart-5',
    bar: 'bg-chart-5',
    iconWrap: 'border-chart-5/45 bg-chart-5/10 text-chart-5',
  },
}

/** The label that marks «افق مهدوی» as an analytical and opinion-based section. */
export function HorizonLabel({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center rounded-pill border border-gold-line bg-gold-wash px-2.5 py-1 text-2xs font-medium text-gold-strong">
      {text}
    </span>
  )
}

export function HorizonArticleCard({ article, axis }: { article: HorizonArticle; axis: HorizonAxis }) {
  const visual = axisVisuals[axis.id]

  return (
    <Link
      to={`/horizon/${article.id}`}
      className="glass group flex h-full flex-col rounded-lg p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <span className={`numeric rounded-pill border px-2.5 py-1 text-2xs ${visual.badge}`}>
          مقاله {formatCount(article.order)}
        </span>
        <span className="numeric inline-flex items-center gap-1 text-2xs text-subtle">
          <Clock className="size-3" aria-hidden />
          {formatCount(horizonReadingTime(article))} دقیقه
        </span>
      </div>

      <h3 className="mt-4 text-lg leading-snug font-bold text-ink transition-colors group-hover:text-accent-strong">
        {article.title}
      </h3>
      <p className="mt-2.5 text-sm leading-loose text-muted">{article.summary}</p>

      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-medium text-accent-strong">
        خواندن مقاله
        <ArrowLeft className="size-3.5" aria-hidden />
      </span>
    </Link>
  )
}
