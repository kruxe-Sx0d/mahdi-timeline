import { cx } from '../lib/cx'
import type { EventImage } from '../types/event'

/**
 * A photograph attached to a historical event. Every image carries its
 * caption, photographer and license, because the photographs come from
 * free-licensed archives and must stay attributed.
 */
export function EventFigure({ image, className }: { image: EventImage; className?: string }) {
  return (
    <figure className={cx('glass overflow-hidden rounded-lg', className)}>
      <img
        src={image.src}
        alt={image.alt}
        loading="lazy"
        className="aspect-[16/9] w-full object-cover"
      />
      <figcaption className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <span className="min-w-0 text-xs leading-relaxed text-muted">{image.caption ?? image.alt}</span>
        <span className="font-latin text-2xs text-subtle" dir="ltr">
          {image.credit}
          {' · '}
          {image.sourceUrl ? (
            <a
              href={image.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold underline-offset-2 hover:underline"
            >
              {image.license}
            </a>
          ) : (
            image.license
          )}
        </span>
      </figcaption>
    </figure>
  )
}
