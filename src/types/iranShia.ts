/** Data model for the C1 course «تاریخ تشیع در ایران». */

export interface IranShiaSection {
  heading: string
  paragraphs: string[]
}

export interface IranShiaChronologyEntry {
  /** A display string such as «۲۵۰ ق / ۸۶۴ م»; not used for ordering. */
  date: string
  label: string
}

export interface IranShiaLesson {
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
  sections: IranShiaSection[]
  chronology: IranShiaChronologyEntry[]
  takeaways: string[]
  terms: string[]
  events: string[]
  articles: string[]
  sources: string[]
}

export interface IranShiaCourse {
  id: string
  title: string
  subtitle: string
  /** Opening explanation on the landing page. */
  introduction: string
  /** Note on geography, evidence and terminology. */
  scopeNote: string
  lessons: IranShiaLesson[]
}
