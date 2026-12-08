import type { ReactNode } from 'react'

import { Container } from './Container'
import { Ornament } from './Ornament'

/** Shared inner-page header with a glass panel and a soft green light behind it. */
export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
  size = 'lg',
}: {
  eyebrow?: string
  title: string
  lead?: ReactNode
  children?: ReactNode
  size?: 'md' | 'lg'
}) {
  return (
    <Container size={size} className="pt-8 sm:pt-12">
      <header className="glass relative overflow-hidden rounded-xl px-6 py-10 sm:px-10 sm:py-12">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-28 -end-20 size-72 rounded-full bg-accent/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -start-24 size-72 rounded-full bg-accent/10 blur-3xl"
        />
        <div className="relative">
          {eyebrow && (
            <p className="text-xs font-medium tracking-[0.18em] text-accent-strong uppercase">
              {eyebrow}
            </p>
          )}
          <h1 className="mt-3 max-w-3xl text-3xl leading-[1.35] font-bold text-ink sm:text-4xl">
            {title}
          </h1>
          {lead && <div className="mt-4 max-w-3xl text-base leading-loose text-muted">{lead}</div>}
          {children && <div className="mt-6">{children}</div>}
          <Ornament className="mt-9 max-w-[240px]" />
        </div>
      </header>
    </Container>
  )
}
