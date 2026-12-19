import { Link } from 'react-router'

import { Container } from '../components/Container'
import { ImageArchive } from '../components/ImageArchive'
import { counts } from '../data/index'
import { horizonArticlesForAxis, horizonData } from '../data/horizon'
import { iranShiaCourse } from '../data/iranShia'
import { mahdismIranCourse } from '../data/mahdismIran'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { formatCount } from '../utils/dateUtils'

const linkClass = 'text-accent-strong underline-offset-4 hover:underline'

export function About() {
  useDocumentTitle('درباره پروژه')

  return (
    <Container size="md" className="py-10 sm:py-14">
      <div className="glass relative overflow-hidden rounded-xl p-6 sm:p-9">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -end-16 size-64 rounded-full bg-accent/15 blur-3xl"
        />
        <header className="relative">
          <p className="text-xs font-medium tracking-[0.18em] text-accent-strong uppercase">
            درباره پروژه
          </p>
          <h1 className="mt-3 text-3xl leading-snug font-bold text-ink sm:text-4xl">
            یک آرشیو تاریخی و یک بخش تحلیلی برای مطالعه مهدویت
          </h1>
          <p className="mt-4 text-base leading-loose text-muted">
            «گاه‌شمار مهدویت» یک وب‌سایت آموزشی فارسی درباره تاریخ مهدویت در تشیع دوازده‌امامی و تاریخ
            تشیع و اندیشه مهدویت در ایران است. این مجموعه یک پروژه در دو بخش مکمل است: آرشیوی تاریخی و
            آموزشی، و بخشی تحلیلی و دیدگاهی با نام «افق مهدوی».
          </p>
        </header>

        <div className="prose-fa mt-10 flex flex-col gap-10">
          <section>
            <h2 className="text-xl font-bold text-ink">آرشیو تاریخی و آموزشی</h2>
            <p className="mt-3">
              این بخش رویدادها، اشخاص، مکان‌ها و متن‌های آموزشی را با ارجاع به منابع گرد آورده است:
            </p>
            <ul className="mt-3 list-disc space-y-2 ps-5">
              <li>
                <Link to="/timeline" className={linkClass}>
                  گاه‌شمار رویدادها
                </Link>
                : {formatCount(counts.events)} رویداد در {formatCount(counts.periods)} دوره تاریخی، از
                نخستین کاربرد آشکار لقب «مهدی» در سده نخست قمری تا تدوین بحارالانوار، همراه با{' '}
                {formatCount(counts.people)} شخصیت تاریخی و صفحه جداگانه برای هر رویداد.
              </li>
              <li>
                <Link to="/map" className={linkClass}>
                  نقشه تاریخی
                </Link>
                : {formatCount(counts.places)} مکان مرتبط با رویدادها که هفت مکان آن روی نقشه محلی ترسیم
                شده و «کوه رضوی» بدون نشانگر و در فهرست آمده است.
              </li>
              <li>
                <Link to="/learn" className={linkClass}>
                  بخش آشنایی
                </Link>
                : {formatCount(counts.articles)} مقاله در سه سطح، یک مسیر هفت‌گامی برای شروع، و دو دوره:{' '}
                <Link to="/learn/iran-shia" className={linkClass}>
                  {iranShiaCourse.title}
                </Link>{' '}
                با {formatCount(iranShiaCourse.lessons.length)} درس و{' '}
                <Link to="/learn/mahdism-iran" className={linkClass}>
                  {mahdismIranCourse.title}
                </Link>{' '}
                با {formatCount(mahdismIranCourse.lessons.length)} درس.
              </li>
              <li>
                <Link to="/glossary" className={linkClass}>
                  واژه‌نامه
                </Link>{' '}
                با {formatCount(counts.glossary)} واژه،{' '}
                <Link to="/facts" className={linkClass}>
                  دانستنی‌های تاریخی
                </Link>{' '}
                با {formatCount(counts.facts)} یادداشت کوتاه، و{' '}
                <Link to="/sources" className={linkClass}>
                  کتاب‌شناسی
                </Link>{' '}
                با {formatCount(counts.sources)} منبع در چهار دسته.
              </li>
              <li>
                آرشیو تصویری با {formatCount(counts.images)} تصویر از زیارتگاه‌ها، شهرها، بناها، سکه‌ها و
                نسخه‌های خطی، همراه با نام سازنده و پروانه هر تصویر.
              </li>
            </ul>
            <p className="mt-3">
              دوره «تاریخ تشیع در ایران» تاریخ تشیع در ایران را از سده نخست قمری تا امروز دنبال می‌کند و
              دوره «تاریخ اندیشه مهدویت در ایران» از نخستین انتظارها تا دوره معاصر می‌رسد.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-ink">«افق مهدوی»: بخش تحلیلی و دیدگاهی</h2>
            <p className="mt-3">
              «افق مهدوی» با برچسب «بخش تحلیلی و دیدگاهی» بخش دوم این مجموعه است. این بخش{' '}
              {formatCount(horizonData.articles.length)} مقاله کوتاه تحلیلی در چهار محور دارد و مهدویت را
              با تمدن، عدالت، تحول اجتماعی، مقاومت در برابر سلطه و مسئولیت روزمره پیوند می‌دهد. این
              مقاله‌ها گزارش تاریخی یا روایت مورد اجماع نیستند؛ تحلیل و دیدگاه‌اند و باید در کنار آرشیو
              تاریخی و با نگاه انتقادی خوانده شوند.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {horizonData.axes.map((axis) => (
                <section key={axis.id} className="rounded-lg border border-line bg-surface-2/40 p-4">
                  <h3 className="text-base font-bold text-ink">{axis.title}</h3>
                  <p className="mt-2 text-sm leading-loose text-muted">{axis.description}</p>
                  <ul className="mt-3 flex flex-col gap-1.5 text-sm">
                    {horizonArticlesForAxis(axis.id).map((article) => (
                      <li key={article.id}>
                        <Link to={`/horizon/${article.id}`} className={linkClass}>
                          {article.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <p className="mt-4 text-sm leading-loose text-muted">
              هر مقاله دو لایه اصلی دارد: «خلاصه و آشنایی» و «متن اصلی»؛ چهار مقاله نخست لایه سوم «مطالعه
              عمیق‌تر» را هم دارند. برای خواندن همه مقاله‌ها به{' '}
              <Link to="/horizon" className={linkClass}>
                صفحه «افق مهدوی»
              </Link>{' '}
              بروید.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-ink">روش، منابع و محدودیت‌ها</h2>
            <p className="mt-3">
              روایت بخش تاریخی بر منابع ثبت‌شده در کتاب‌شناسی تکیه دارد: منابع نخستین و کهن، آثار کلامی
              کلاسیک، پژوهش‌های دانشگاهی و مدخل‌های دانشنامه‌ای. متن فارسی هر رویداد بازنویسی و خلاصه
              است، نه ترجمه کامل منبع. جایی که منابع چند تاریخ یا چند تفسیر داده‌اند، اختلاف‌ها در صفحه
              رویداد ثبت شده است. ارجاع‌های «افق مهدوی» جدا از کتاب‌شناسی اصلی و در همان صفحه منابع آمده‌اند.
            </p>
            <p className="mt-3">
              این آرشیو کامل نیست و رویدادها بر پایه اهمیتشان برای موضوع انتخاب شده‌اند. دامنه گاه‌شمار
              چهار دوره تاریخی را در بر می‌گیرد؛ تاریخ تشیع و اندیشه مهدویت در ایران در دو دوره جداگانه
              بررسی شده است. نقشه، مرزهای امروزی را برای جهت‌یابی نشان می‌دهد و مرزهای تاریخی نیست.
            </p>
            <p className="mt-3">
              <Link to="/sources" className={linkClass}>
                دیدن فهرست کامل منابع
              </Link>
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-ink">احترام به نام‌ها و تصاویر</h2>
            <p className="mt-3">
              در سراسر این آرشیو، نام پیامبر و امامان با صلوات و سلام همراه است و نایبان و عالمان با ذکر
              رحمت الهی یاد می‌شوند. روایت تاریخی این سایت بر پایه منابع ثبت‌شده نوشته شده است و اختلاف
              گزارش‌های منابع را پنهان نمی‌کند.
            </p>
            <p className="mt-3">
              هیچ تصویری از پیامبر، امامان یا نایبان در سایت نیست. تصویرها تنها به زیارتگاه‌ها، شهرها،
              بناهای تاریخی، سکه‌ها و نسخه‌های خطی مربوط‌اند و نام سازنده و پروانه هرکدام ثبت شده است.
            </p>
          </section>

          <ImageArchive />

          <section>
            <h2 className="text-xl font-bold text-ink">فناوری</h2>
            <p className="mt-3">
              این وب‌اپلیکیشن یک سایت ایستا است: React، TypeScript، Vite و Tailwind CSS، با داده‌های
              ساختاریافته در فایل‌های JSON محلی. هیچ سرور یا پایگاه داده‌ای در زمان اجرا به کار نمی‌رود.
              قلم‌ها (وزیرمتن برای فارسی و Inter برای لاتین) از خود سایت بارگذاری می‌شوند. درستی داده‌ها با
              فرمان{' '}
              <code className="numeric rounded-sm bg-surface-2 px-1.5 py-0.5 text-xs">
                npm run validate:data
              </code>{' '}
              بررسی می‌شود.
            </p>
          </section>
        </div>
      </div>
    </Container>
  )
}
