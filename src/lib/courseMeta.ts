import type { CourseId } from '../types/course'

/** Interface-level facts about each course, used for links outside the course pages. */
export interface CourseMeta {
  /** Full course title, as published on the course landing page. */
  title: string
  /** Short label for filters and badges. */
  shortTitle: string
  basePath: string
}

export const courseIds = ['iran-shia', 'mahdism-iran'] as const

export const courseMeta: Record<CourseId, CourseMeta> = {
  'iran-shia': {
    title: 'تاریخ تشیع در ایران',
    shortTitle: 'تشیع در ایران',
    basePath: '/learn/iran-shia',
  },
  'mahdism-iran': {
    title: 'تاریخ اندیشه مهدویت در ایران',
    shortTitle: 'اندیشه مهدویت',
    basePath: '/learn/mahdism-iran',
  },
}
