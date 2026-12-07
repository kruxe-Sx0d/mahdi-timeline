import { Container } from '../components/Container'
import { Badge } from '../components/Badge'
import { SourceItem, sourceTypeDescriptions, sourceTypeLabels } from '../components/SourceList'
import { counts, sources } from '../data/index'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import type { SourceType } from '../types/common'
import { formatCount } from '../utils/dateUtils'

const typeOrder: SourceType[] = ['primary', 'classical', 'academic', 'encyclopedia']

export function SourcesPage() {
  useDocumentTitle('منابع و کتاب‌شناسی')

  return (
    <Container className="py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-xs font-medium tracking-[0.18em] text-gold-bright uppercase">کتاب‌شناسی</p>
        <h1 className="mt-3 text-3xl leading-snug font-bold text-ink sm:text-4xl">منابع و ارزیابی آن‌ها</h1>
        <p className="mt-4 text-base leading-loose text-muted">
          در این پروژه <span className="numeric text-ink-2">{formatCount(counts.sources)}</span> منبع ثبت
          شده است. منابع نخستین و کلاسیک، پژوهش‌های دانشگاهی و مدخل‌های دانشنامه‌ای در چهار گروه آمده‌اند.
          هر منبع، وضعیت بازبینی خود را صریح نشان می‌دهد.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs text-muted">منابع بازبینی‌شده</p>
          <p className="numeric mt-1 text-2xl font-bold text-verified">{formatCount(counts.verifiedSources)}</p>
          <p className="mt-1 text-2xs leading-relaxed text-subtle">
            صفحه یا مدخل آن‌ها در این پژوهش باز و خوانده شده است.
          </p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs text-muted">منابع نیازمند بازبینی</p>
          <p className="numeric mt-1 text-2xl font-bold text-unverified">{formatCount(counts.unverifiedSources)}</p>
          <p className="mt-1 text-2xs leading-relaxed text-subtle">
            اطلاعات کتاب‌شناختی آن‌ها بررسی شده، اما متن اصلی مقابله نشده است.
          </p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <p className="text-xs text-muted">رویدادهای ارجاع‌دار</p>
          <p className="numeric mt-1 text-2xl font-bold text-ink">{formatCount(counts.events)}</p>
          <p className="mt-1 text-2xs leading-relaxed text-subtle">
            هر رویداد دست‌کم به یک منبع پیوست ارجاع دارد.
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-sm border border-line bg-surface-2 px-4 py-3">
        <span className="text-xs text-muted">راهنمای نشان‌ها:</span>
        <Badge tone="verified">بازبینی‌شده</Badge>
        <Badge tone="unverified">نیازمند بازبینی</Badge>
        <span className="text-2xs text-subtle">
          منابع «نیازمند بازبینی» با منابع بازبینی‌شده هم‌ارز نیستند.
        </span>
      </div>

      <div className="mt-12 flex flex-col gap-12">
        {typeOrder.map((type) => {
          const items = sources.filter((source) => source.type === type)
          if (items.length === 0) return null
          return (
            <section key={type} aria-labelledby={`source-type-${type}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-3">
                <div>
                  <h2 id={`source-type-${type}`} className="text-xl font-bold text-ink">
                    {sourceTypeLabels[type]}
                  </h2>
                  <p className="mt-1 max-w-3xl text-sm leading-loose text-muted">
                    {sourceTypeDescriptions[type]}
                  </p>
                </div>
                <p className="numeric text-xs text-subtle">{formatCount(items.length)} منبع</p>
              </div>
              <div className="mt-5 grid gap-4 xl:grid-cols-2">
                {items.map((source) => (
                  <SourceItem key={source.id} source={source} />
                ))}
              </div>
            </section>
          )
        })}
      </div>

      <section className="mt-14 rounded-lg border border-line bg-surface p-6">
        <h2 className="text-lg font-bold text-ink">درباره این کتاب‌شناسی</h2>
        <div className="prose-fa mt-3 space-y-3 text-sm">
          <p>
            منابع اولیه و کلاسیک این فهرست از راه ارجاع‌های کتاب‌شناختی مدخل‌های دایرةالمعارف ایرانیکا
            شناسایی شده‌اند. در این پژوهش متن عربی آن‌ها مستقیماً مقابله نشده؛ به همین دلیل همه آن‌ها
            نشان «نیازمند بازبینی» دارند.
          </p>
          <p>
            مدخل‌های ایرانیکا که نشانی آن‌ها ثبت شده، در این پژوهش باز و خوانده شده‌اند و به همین
            دلیل «بازبینی‌شده» نشان‌گذاری شده‌اند. هیچ نشانی در این فهرست بدون بازکردن صفحه ثبت نشده
            است.
          </p>
          <p>
            برای پژوهش‌های دانشگاهی، کتاب‌شناسی موجود در پایان مدخل‌های ایرانیکا نقطه شروع مناسب‌تری
            است؛ این پروژه جایگزین مطالعه متن اصلی نیست.
          </p>
        </div>
      </section>
    </Container>
  )
}
