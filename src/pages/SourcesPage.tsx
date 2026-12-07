import { BookMarked, FileText, Library } from 'lucide-react'

import { Container } from '../components/Container'
import { PageHeader } from '../components/PageHeader'
import { SourceItem, sourceTypeDescriptions, sourceTypeLabels } from '../components/SourceList'
import { counts, sources } from '../data/index'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import type { SourceType } from '../types/common'
import { formatCount } from '../utils/dateUtils'

const typeOrder: SourceType[] = ['primary', 'classical', 'academic', 'encyclopedia']

export function SourcesPage() {
  useDocumentTitle('منابع و کتاب‌شناسی')

  const primaryAndClassical = sources.filter(
    (source) => source.type === 'primary' || source.type === 'classical',
  ).length
  const withLinks = sources.filter((source) => Boolean(source.url)).length

  return (
    <>
      <PageHeader
        eyebrow="کتاب‌شناسی"
        title="منابع و پژوهش‌ها"
        lead={
          <>
            این صفحه کتاب‌شناسی پروژه است: منابع نخستین و کلاسیک، پژوهش‌های دانشگاهی و مدخل‌های
            دانشنامه‌ای که روایت‌های گاه‌شمار بر آن‌ها تکیه دارد. برای هر منبع، اطلاعات کتاب‌شناختی،
            موضوع و رویدادهایی که به آن ارجاع می‌دهند آمده است.
          </>
        }
      >
        <dl className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-line/70 bg-surface-2/50 p-4">
            <dt className="flex items-center gap-2 text-xs text-muted">
              <Library className="size-4 text-accent" aria-hidden />
              منابع ثبت‌شده
            </dt>
            <dd className="numeric mt-1 text-2xl font-bold text-ink">{formatCount(counts.sources)}</dd>
          </div>
          <div className="rounded-lg border border-line/70 bg-surface-2/50 p-4">
            <dt className="flex items-center gap-2 text-xs text-muted">
              <BookMarked className="size-4 text-accent" aria-hidden />
              منابع نخستین و کلاسیک
            </dt>
            <dd className="numeric mt-1 text-2xl font-bold text-ink">
              {formatCount(primaryAndClassical)}
            </dd>
          </div>
          <div className="rounded-lg border border-line/70 bg-surface-2/50 p-4">
            <dt className="flex items-center gap-2 text-xs text-muted">
              <FileText className="size-4 text-accent" aria-hidden />
              منابع با نسخه آنلاین
            </dt>
            <dd className="numeric mt-1 text-2xl font-bold text-ink">{formatCount(withLinks)}</dd>
          </div>
        </dl>
      </PageHeader>

      <Container className="py-10 sm:py-14">
        <div className="flex flex-col gap-12">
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

        <section className="glass mt-14 rounded-lg p-6">
          <h2 className="text-lg font-bold text-ink">درباره این کتاب‌شناسی</h2>
          <div className="prose-fa mt-3 space-y-3 text-sm">
            <p>
              اطلاعات کتاب‌شناختی منابع نخستین و کلاسیک این فهرست، از ارجاع‌های موجود در مدخل‌های
              دایرةالمعارف ایرانیکا و پژوهش‌های دانشگاهی شناسایی شده است. متن عربی این آثار در این
              پروژه مستقیماً مقابله نشده است و برای پژوهش جدی، مراجعه به نسخه‌های چاپی ضروری است.
            </p>
            <p>
              مدخل‌های دانشنامه‌ای که نشانی اینترنتی آن‌ها ثبت شده، در جریان پژوهش خوانده شده‌اند. با
              این حال، این فهرست ادعا نمی‌کند که همه جزئیات هر منبع به‌طور مستقل بازبینی شده است؛
              کتاب‌شناسی ابزار ادامه مطالعه است، نه جایگزین آن.
            </p>
            <p>
              برای پژوهش‌های دانشگاهی، کتاب‌شناسی پایان هر مدخل ایرانیکا و آثار معرفی‌شده در بخش
              «پژوهش و منبع‌شناسی» نقطه شروع مناسب‌تری است.
            </p>
          </div>
        </section>
      </Container>
    </>
  )
}
