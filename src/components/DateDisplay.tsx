import { cx } from '../lib/cx'
import type { DateReliability, HistoricalDate } from '../types/common'
import { formatDate, reliabilityLabels } from '../utils/dateUtils'

/** Displays a historical date; `sortYear` is never shown as a date. */
export function DateDisplay({
  date,
  reliability,
  className,
  size = 'md',
}: {
  date: HistoricalDate
  reliability?: DateReliability
  className?: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const sizeClass = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl sm:text-2xl',
  }[size]

  return (
    <div className={cx('flex flex-col gap-1', className)}>
      <p className={cx('numeric font-medium text-ink', sizeClass)}>{formatDate(date)}</p>
      {reliability && reliability !== 'exact' && (
        <p className="text-2xs text-unverified">{reliabilityLabels[reliability]}</p>
      )}
    </div>
  )
}
