/** Shared data model for the multi-lesson courses on the site (C1, C2). */

/** Route ids of the courses that publish lessons under `/learn`. */
export type CourseId = 'iran-shia' | 'mahdism-iran'

export interface CourseSection {
  heading: string
  paragraphs: string[]
  /** Optional photograph from the image manifest (see images.json). */
  imageId?: string
}

export interface CourseChronologyEntry {
  /** A display string such as «۲۵۰ ق / ۸۶۴ م»; not used for ordering. */
  date: string
  label: string
}

export interface CourseLesson {
  id: string
  /** 1-based position in the course. */
  order: number
  title: string
  subtitle: string
  /** The period covered, as a short display string. */
  period: string
  /** Rough reading time in minutes. */
  durationMinutes: number
  intro: string
  objectives: string[]
  sections: CourseSection[]
  chronology: CourseChronologyEntry[]
  takeaways: string[]
  terms: string[]
  articles: string[]
  sources: string[]
}

export interface Course {
  id: string
  title: string
  subtitle: string
  /** Opening explanation on the landing page. */
  introduction: string
  /** Note on geography, evidence and terminology. */
  scopeNote: string
  lessons: CourseLesson[]
}
