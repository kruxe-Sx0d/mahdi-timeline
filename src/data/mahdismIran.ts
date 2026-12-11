import type { Course, CourseLesson } from '../types/course'

import lesson01 from './mahdismIran/lesson-01.json'
import lesson02 from './mahdismIran/lesson-02.json'
import lesson03 from './mahdismIran/lesson-03.json'
import lesson04 from './mahdismIran/lesson-04.json'
import lesson05 from './mahdismIran/lesson-05.json'
import lesson06 from './mahdismIran/lesson-06.json'
import lesson07 from './mahdismIran/lesson-07.json'
import lesson08 from './mahdismIran/lesson-08.json'
import lesson09 from './mahdismIran/lesson-09.json'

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
] as CourseLesson[]

export const mahdismIranCourse: Course = {
  id: 'mahdism-iran',
  title: 'تاریخ اندیشه مهدویت در ایران',
  subtitle: 'از نخستین انتظارها تا دوره معاصر، در نه درس',
  introduction:
    'این دوره تاریخ اندیشه مهدویت در ایران را دنبال می‌کند: از نخستین انتظارها برای آمدن نجات‌دهنده در سده‌های نخست اسلامی تا جنبش‌های مهدوی دوره میانه، شیخیه و بابیه در دوره قاجار، و بحث‌های امروز. پرسش اصلی این است: مردم و عالمان در هر دوره از امام پنهان چه انتظاری داشتند، آن انتظار را چگونه بیان می‌کردند، و چه کسانی به نام آن ادعای اختیار دینی یا سیاسی کردند؟',
  scopeNote:
    'واژه «مهدویت» در این دوره به باور به امام دوازدهم و انتظار ظهور او در تشیع دوازده‌امامی اشاره دارد. این دوره میان تشیع دوازده‌امامی، زیدیه و اسماعیلیه تفاوت می‌گذارد و جریان‌های صوفیانه، شیخی، بابی و بهائی را با نام‌هایی که خودشان به کار می‌برند معرفی می‌کند. هیچ باوری در این دوره «درست» یا «نادرست» خوانده نمی‌شود. هر جا منابع با هم اختلاف دارند، اختلاف گفته می‌شود و هر جا شواهد کافی نیست، همان‌جا نوشته شده است.',
  lessons
}

export const sortedMahdismIranLessons = [...lessons].sort((a, b) => a.order - b.order)

export const mahdismIranLessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]))

export const mahdismIranWordCount = lessons.reduce(
  (total, lesson) =>
    total +
    [lesson.intro, ...lesson.sections.flatMap((section) => section.paragraphs)]
      .join(' ')
      .split(/\s+/)
      .filter(Boolean).length,
  0,
)
