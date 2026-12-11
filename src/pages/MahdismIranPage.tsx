import { Link } from 'react-router'

import { CourseLandingView } from '../components/CourseViews'
import {
  mahdismIranCourse,
  mahdismIranWordCount,
  sortedMahdismIranLessons,
} from '../data/mahdismIran'

export function MahdismIranPage() {
  return (
    <CourseLandingView
      course={mahdismIranCourse}
      lessons={sortedMahdismIranLessons}
      wordCount={mahdismIranWordCount}
      basePath="/learn/mahdism-iran"
      eyebrow="بخش تازه · تاریخ اندیشه مهدویت در ایران"
      aboutTitle="درباره نام‌ها، مرزها و شواهد"
      aboutExtra={
        <p>
          این دوره مکمل «تاریخ تشیع در ایران» است. آن دوره تاریخ عمومی تشیع را می‌گوید؛ این دوره فقط
          به اندیشه مهدویت و جریان‌هایی می‌پردازد که گرد انتظار امام پنهان شکل گرفتند. برای آشنایی با
          پایه‌های عقیده، گام‌های هفت‌گانه و مقاله‌های بخش{' '}
          <Link to="/learn" className="text-accent-strong hover:underline">
            آشنایی با مهدویت
          </Link>{' '}
          را ببینید.
        </p>
      }
      lessonsTitle="نه درس به ترتیب زمان"
      lessonsDescription="چهار درس میانی این دوره به شیخیه، بابیه و آیین بهائی می‌پردازد. این درس‌ها هسته اصلی دوره‌اند و با تفصیل بیشتری نوشته شده‌اند. خواندن به ترتیب پیشنهاد می‌شود، اما هر درس جداگانه هم قابل مطالعه است."
      methodTitle="روش این دوره"
      methodParagraphs={[
        'هر درس بر منابعی تکیه دارد که در همین نشست باز و خوانده شده‌اند: بیشتر مدخل‌های دانشنامه ایرانیکا و چند مدخل بریتانیکا. ارجاع کتاب‌شناختی هر منبع در بخش منابع آمده است.',
        'روایت‌های جوامع دینی، اسناد دوره قاجار و پژوهش‌های دانشگاهی با هم یکی نشده‌اند. هر جا این روایت‌ها اختلاف دارند، اختلاف در متن گفته می‌شود و خواننده می‌فهمد که چرا گزارش‌ها متفاوت‌اند.',
      ]}
    />
  )
}
