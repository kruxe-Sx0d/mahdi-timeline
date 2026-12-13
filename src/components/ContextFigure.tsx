import { cx } from '../lib/cx'
import type { ImageCredit } from '../types/image'

/**
 * A photograph from the image manifest, shown with its caption, creator and a
 * link to the license. Used inside articles and the photo archive.
 */
export function ContextFigure({ image, className }: { image: ImageCredit; className?: string }) {
  return (
    <figure className={cx('glass overflow-hidden rounded-lg', className)}>
      <img
        src={image.file}
        alt={image.alt}
        loading="lazy"
        decoding="async"
        className="aspect-[16/9] w-full bg-surface-2 object-cover"
      />
      <figcaption className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <span className="min-w-0 text-xs leading-relaxed text-muted">{image.caption}</span>
        <span className="font-latin text-2xs text-subtle" dir="ltr">
          {image.creator}
          {' · '}
          {image.licenseUrl ? (
            <a
              href={image.licenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold underline-offset-2 hover:underline"
            >
              {image.license}
            </a>
          ) : (
            image.license
          )}
          {image.sourceUrl ? (
            <>
              {' · '}
              <a
                href={image.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gold underline-offset-2 hover:underline"
              >
                منبع
              </a>
            </>
          ) : null}
        </span>
      </figcaption>
    </figure>
  )
}
