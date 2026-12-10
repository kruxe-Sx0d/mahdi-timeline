import type { IranShiaCourse, IranShiaLesson } from '../types/iranShia'

import lesson01 from './iranShia/lesson-01.json'
import lesson02 from './iranShia/lesson-02.json'
import lesson03 from './iranShia/lesson-03.json'
import lesson04 from './iranShia/lesson-04.json'
import lesson05 from './iranShia/lesson-05.json'
import lesson06 from './iranShia/lesson-06.json'
import lesson07 from './iranShia/lesson-07.json'
import lesson08 from './iranShia/lesson-08.json'
import lesson09 from './iranShia/lesson-09.json'
import lesson10 from './iranShia/lesson-10.json'

const lessons = [
  lesson01,
  lesson02,
  lesson03,
  lesson04,
  lesson05,
  lesson06,
  lesson07,
  lesson08,
  lesson09,
  lesson10,
] as IranShiaLesson[]

export const iranShiaCourse: IranShiaCourse = {
  id: 'iran-shia',
  title: 'تاریخ تشیع در ایران',
  subtitle: 'از فتح اسلامی تا دوره معاصر، در ده درس',
  introduction:
    'این دوره، تاریخ تشیع در سرزمین ایران را از سده نخست قمری تا دوره معاصر دنبال می‌کند. پرسش اصلی این است: چگونه در سرزمینی که تا دوره صفوی اکثریت سنی داشت، تشیع دوازده‌امامی به دین رسمی و سپس دین اکثریت تبدیل شد؟ پاسخ، یک رویداد واحد نیست؛ ترکیبی است از مهاجرت، سیاست دودمان‌ها، تلاش عالمان، ساختن نهادها و زندگی روزمره مردم.',
  scopeNote:
    'واژه «ایران» در این دوره به سرزمینی اشاره دارد که مرزهای آن در هر سده تغییر می‌کرد. گاهی فلات ایران، خراسان، ماوراءالنهر و بخش‌هایی از میان‌رودان را در بر می‌گرفت و گاهی به قلمرو یک دودمان محدود می‌شد. مرزهای امروزی ایران را نباید به گذشته برگرداند. این دوره همچنین میان تشیع دوازده‌امامی، زیدیه، اسماعیلیه و جریان‌های صوفی تفاوت می‌گذارد و هر جا شواهد کافی نباشد، آن را آشکار می‌گوید.',
  lessons,
}

export const sortedIranShiaLessons = [...lessons].sort((a, b) => a.order - b.order)

export const iranShiaLessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]))

export const iranShiaWordCount = lessons.reduce(
  (total, lesson) =>
    total +
    [lesson.intro, ...lesson.sections.flatMap((section) => section.paragraphs)]
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length,
  0,
)
