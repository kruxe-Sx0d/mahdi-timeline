import { imageById, images } from '../data/index'
import { formatCount } from '../utils/dateUtils'
import { ContextFigure } from './ContextFigure'

/** The most representative photographs of the archive, in a compact grid. */
const featuredIds = [
  'samarra-great-mosque',
  'samarra-abu-dulaf',
  'baghdad-abbasid-palace',
  'kufa-mosque-1915',
  'karbala-1765',
  'qom-cemetery-19c',
]

export function ImageArchive() {
  const featured = featuredIds
    .map((id) => imageById.get(id))
    .filter((image): image is NonNullable<typeof image> => Boolean(image))

  return (
    <section id="photos" className="scroll-mt-24">
      <h2 className="text-xl font-bold text-ink">آرشیو تصویری</h2>
      <p className="mt-3">
        همه عکس‌ها، سکه‌ها، نسخه‌های خطی و نقشه‌های این سایت از آرشیوهای عمومی گرفته شده‌اند و
        پروانه هرکدام در زیر تصویر آمده است. در مجموع {formatCount(images.length)} تصویر با
        اطلاعات کامل سازنده و پروانه در پروژه ثبت شده است.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {featured.map((image) => (
          <ContextFigure key={image.id} image={image} />
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">
        جدول کامل سازندگان و پروانه‌ها در فایل <code className="font-latin text-xs">src/data/images.json</code>{' '}
        نگهداری می‌شود و در فرمان <code className="font-latin text-xs">npm run validate:data</code> بررسی
        می‌شود.
      </p>
    </section>
  )
}
