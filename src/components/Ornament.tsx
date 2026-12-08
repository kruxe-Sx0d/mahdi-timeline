import { cx } from '../lib/cx'

/**
 * A gilded eight-point star between two hairlines, used as a section
 * divider. Purely decorative, so it is hidden from assistive technology.
 */
export function Ornament({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cx('flex items-center gap-4 text-gold', className)}>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-gold-line to-transparent" />
      <svg width="46" height="18" viewBox="0 0 46 18" fill="none" className="shrink-0 text-gold">
        <g stroke="currentColor" strokeWidth="1">
          <rect x="18" y="4" width="10" height="10" />
          <rect x="18" y="4" width="10" height="10" transform="rotate(45 23 9)" />
        </g>
        <circle cx="23" cy="9" r="1.2" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold-line to-transparent" />
    </div>
  )
}
