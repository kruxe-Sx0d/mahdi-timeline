import { Link } from 'react-router'

import { Container } from '../components/Container'
import { ImageArchive } from '../components/ImageArchive'
import { counts } from '../data/index'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { formatCount } from '../utils/dateUtils'

export function About() {
  useDocumentTitle('درباره پروژه')

  return (
    <Container size="md" className="py-10 sm:py-14">
      <div className="glass relative overflow-hidden rounded-xl p-6 sm:p-9">
      <div aria-hidden className="pointer-events-none absolute -top-24 -end-16 size-64 rounded-full bg-accent/15 blur-3xl" />
      <header className="relative">
        <p className="text-xs font-medium tracking-[0.18em] text-accent-strong uppercase">درباره پروژه</p>
        <h1 className="mt-3 text-3xl leading-snug font-bold text-ink sm:text-4xl">
          یک آرشیو تاریخی برای مطالعه مهدویت
        </h1>
        <p className="mt-4 text-base leading-loose text-muted">
          «گاه‌شمار مهدویت» تلاشی است برای مرتب‌کردن رویدادهای مرتبط با تاریخ مهدویت در تشیع
          دوازده‌امامی در یک پیوستار زمانی روشن؛ از پیش‌زمینه‌های فکری سده نخست تا تثبیت کلامی غیبت در
          سده پنجم قمری.
        </p>
      </header>

      <div className="prose-fa mt-10 flex flex-col gap-10">
        <section>
          <h2 className="text-xl font-bold text-ink">هدف</h2>
          <p className="mt-3">
            این پروژه برای مطالعه و آموزش ساخته شده است، نه برای تبلیغ یا جدال کلامی. هدف آن این است
            که خواننده بتواند ببیند یک آموزه چگونه در بستر تاریخی شکل می‌گیرد: کدام گزارش‌ها هم‌زمان
            با رویدادند، کدام‌ها دهه‌ها بعد نوشته شده‌اند، و کدام پرسش‌ها هنوز پاسخ روشنی ندارند.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">دامنه</h2>
          <p className="mt-3">
            دامنه پروژه آگاهانه محدود است. چهار دوره پوشش داده شده است: پیش‌زمینه‌های تاریخی و فکری،
            امام حسن عسکری و تولد امام دوازدهم، غیبت صغری، و غیبت کبری همراه با تطور کلامی. رویدادهای
            نامرتبط با این محور، یا دوره‌های صفوی و معاصر، به‌جز یک نقطه تداوم در سنت حدیثی متأخر،
            بررسی نشده‌اند.
          </p>
          <p className="mt-3">
            در مجموع             <span className="numeric text-ink">{formatCount(counts.events)}</span> رویداد،{' '}
            <span className="numeric text-ink">{formatCount(counts.people)}</span> شخصیت تاریخی،{' '}
            <span className="numeric text-ink">{formatCount(counts.places)}</span> مکان،{' '}
            <span className="numeric text-ink">{formatCount(counts.articles)}</span> مقاله آموزشی،{' '}
            <span className="numeric text-ink">{formatCount(counts.glossary)}</span> واژه و{' '}
            <span className="numeric text-ink">{formatCount(counts.sources)}</span> منبع ثبت شده است.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">روش پژوهش</h2>
          <p className="mt-3">
            برای هر رویداد، نخست مدخل‌های دانشنامه‌ای معتبر (به‌ویژه دایرةالمعارف ایرانیکا) خوانده شد
            و سپس ارجاع‌های کتاب‌شناختی آن‌ها پیگیری شد. متن فارسی هر رویداد بازنویسی شده است و نقل
            مستقیم طولانی از منابع ندارد. هرجا منبعی چند تاریخ یا چند تفسیر متفاوت داده، هر دو در
            بخش «اختلاف منابع» یا «تاریخ‌های جایگزین» ثبت شده است.
          </p>
          <p className="mt-3">
            دو ارزیابی جداگانه برای هر رویداد ثبت می‌شود: «اعتبار تاریخ» که به دقت و قطعیت سال‌بندی
            می‌پردازد (دقیق، تقریبی، مورد اختلاف، نامشخص) و «اعتبار تاریخی» که به میزان استناد رویداد
            در منابع مربوط است (خوب مستند، روایت سنتی، مورد اختلاف، نامطمئن). یک رویداد می‌تواند
            هم‌زمان «خوب مستند» و «تاریخ مورد اختلاف» باشد.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">اختلاف‌های تاریخی</h2>
          <p className="mt-3">
            در این پروژه کوشش شده اختلاف‌ها پنهان نشوند. نمونه‌ها: تاریخ تولد امام حسن عسکری در منابع
            سوم و چهارم قمری چندگانه است؛ سال تولد امام دوازدهم و حتی وقوع آن در منابع نخستین محل
            اختلاف است؛ تاریخ مرگ امام یازدهم در دو روایت متفاوت آمده؛ و اصالت نهاد نیابت چهارگانه در
            پژوهش‌های دانشگاهی معاصر بررسی انتقادی شده است. هیچ‌یک از این اختلاف‌ها با ادعای قطعیت
            حل نشده است.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">منابع و محدودیت‌ها</h2>
          <p className="mt-3">
            منابع این پروژه در سه لایه‌اند: منابع کهن (فرقه‌نگاری و حدیث)، آثار کلامی کلاسیک، و
            پژوهش‌های دانشگاهی و دانشنامه‌ای. اطلاعات کتاب‌شناختی منابع کلاسیک عمدتاً از ارجاع‌های
            مدخل‌های ایرانیکا گرفته شده و متن عربی آن‌ها مستقیماً مقابله نشده است؛ این نکته در صفحه
            منابع نیز یادآوری شده است تا خواننده بداند هر گزاره تا چه حد پشتوانه دارد.
          </p>
          <p className="mt-3">
            محدودیت اصلی این پروژه، اتکای آن به منابع لاتین و انگلیسی در دسترس و نبود مقابله مستقیم
            با متن عربی نسخه‌های چاپی است. همچنین این آرشیو کامل نیست و رویدادها بر پایه اهمیتشان برای
            موضوع انتخاب شده‌اند. برخی رویدادهای مهم، بسته به میزان اطلاعات قابل تأیید، توضیح کوتاه‌تری
            دارند و این کوتاهی آگاهانه است، نه نتیجه کمبود پژوهش.
          </p>
          <p className="mt-3">
            <Link to="/sources" className="text-accent-strong underline-offset-4 hover:underline">
              دیدن فهرست کامل منابع
            </Link>
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">مسیر یادگیری</h2>
          <p className="mt-3">
            این پروژه فقط یک گاه‌شمار نیست؛ یک مسیر یادگیری هم دارد. بخش{' '}
            <Link to="/learn" className="text-accent-strong underline-offset-4 hover:underline">
              آشنایی با مهدویت
            </Link>{' '}
            از ساده‌ترین پرسش‌ها آغاز می‌شود و به بحث‌های کلامی و پژوهشی می‌رسد. واژه‌نامه و
            دانستنی‌های تاریخی، ورودی‌های کوتاه‌تری برای همان مسیر فراهم می‌کنند.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-ink">احترام به نام‌ها و تصاویر</h2>
          <p className="mt-3">
            در سراسر این آرشیو، نام پیامبر و امامان با صلوات و سلام همراه است و نایبان و عالمان با
            ذکر رحمت الهی یاد می‌شوند. روایت این سایت از دیدگاه تاریخ‌نگاری شیعه امامیه نوشته شده
            است، هرچند اختلاف گزارش‌های منابع را پنهان نمی‌کند.
          </p>
          <p className="mt-3">
            هیچ تصویری از پیامبر، امامان یا نایبان در سایت نیست. عکس‌ها تنها به زیارتگاه‌ها، شهرها و
            بناهای تاریخی مربوط‌اند و همه از آرشیوهای آزاد، با نام عکاس و مجوز، گرفته شده‌اند.
          </p>
        </section>

        <ImageArchive />

        <section>
          <h2 className="text-xl font-bold text-ink">فناوری</h2>
          <p className="mt-3">
            این وب‌اپلیکیشن یک سایت ایستا است: React، TypeScript، Vite و Tailwind CSS، با داده‌های
            ساختاریافته در فایل‌های JSON محلی. هیچ سرور، پایگاه داده یا سرویس بیرونی در زمان اجرا به
            کار نمی‌رود. قلم‌ها (وزیرمتن برای فارسی و Inter برای لاتین) از بسته‌های npm و به‌صورت
            میزبانی‌شده در همان سایت بارگذاری می‌شوند.
          </p>
          <p className="mt-3">
            اعتبارسنجی داده‌ها با فرمان <code className="numeric rounded-sm bg-surface-2 px-1.5 py-0.5 text-xs">npm run validate:data</code>{' '}
            انجام می‌شود و ارجاع‌های ناقص، شناسه‌های تکراری و ساختارهای نامعتبر را می‌یابد.
          </p>
        </section>
      </div>
      </div>
    </Container>
  )
}
