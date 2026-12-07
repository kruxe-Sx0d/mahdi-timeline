import type { ReactNode } from 'react'

import { cx } from '../lib/cx'

export function SectionHeading({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  return (
    <div className={cx('flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="max-w-3xl">
        {eyebrow && (
          <p className="mb-3 text-xs font-medium tracking-[0.18em] text-accent-strong uppercase">{eyebrow}</p>
        )}
        <h2 className="text-2xl leading-snug font-bold text-ink sm:text-3xl">{title}</h2>
        {description && <p className="mt-3 text-base leading-loose text-muted">{description}</p>}
      </div>
      {actions}
    </div>
  )
}
