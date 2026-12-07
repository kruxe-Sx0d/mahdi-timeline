import type { ReactNode } from 'react'

import { cx } from '../lib/cx'

export function Container({
  children,
  className,
  size = 'lg',
}: {
  children: ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const width = { sm: 'max-w-[720px]', md: 'max-w-[920px]', lg: 'max-w-[1200px]' }[size]
  return <div className={cx('mx-auto w-full px-5 sm:px-8', width, className)}>{children}</div>
}
