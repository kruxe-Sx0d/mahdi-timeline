import { ArrowLeft, Clock } from 'lucide-react'
import { Link } from 'react-router'

import type { Article } from '../types/content'
import { articleReadingTime } from '../utils/readingTime'
import { formatCount } from '../utils/dateUtils'
import { LevelBadge } from './Badge'

export const articleCategoryLabels: Record<Article['category'], string> = {
  foundations: 'مبانی و مفاهیم',
  background: 'زمینه تاریخی',
  scholarship: 'پژوهش و منبع‌شناسی',
}

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link
      to={`/learn/${article.id}`}
      className="glass group flex h-full flex-col rounded-lg p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <LevelBadge level={article.level} />
        <span className="text-2xs text-subtle">{articleCategoryLabels[article.category]}</span>
        <span className="numeric ms-auto inline-flex items-center gap-1 text-2xs text-subtle">
          <Clock className="size-3" aria-hidden />
          {formatCount(articleReadingTime(article))} دقیقه
        </span>
      </div>

      <h3 className="mt-3 text-lg leading-snug font-bold text-ink transition-colors group-hover:text-accent-strong">
        {article.title}
      </h3>
      {article.subtitle && <p className="mt-1 text-xs text-subtle">{article.subtitle}</p>}
      <p className="mt-3 line-clamp-3 text-sm leading-loose text-muted">{article.summary}</p>

      <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-medium text-accent-strong">
        خواندن مقاله
        <ArrowLeft className="size-3.5" aria-hidden />
      </span>
    </Link>
  )
}
