import type { Confidence, DateReliability, HistoricalDate, VerificationStatus } from './common'
import type { CourseId } from './course'

export interface EventImage {
  src: string
  alt: string
  /** Persian caption shown under the photograph. */
  caption?: string
  /** Photographer or collection, shown with the license. */
  credit: string
  /** Free license name, e.g. "CC BY-SA 4.0" or "Public domain". */
  license: string
  /** Archive page the file was taken from. */
  sourceUrl?: string
}

/**
 * A link from a timeline event to the course lesson that explains it.
 * Stored only on the event (see `src/utils/courseLinks.ts`), never on the lesson.
 */
export interface EventLessonRef {
  course: CourseId
  lessonId: string
}

export interface HistoricalEvent {
  id: string
  title: string
  englishTitle?: string
  period: string
  category: string
  dates: HistoricalDate
  dateReliability: DateReliability
  confidence: Confidence
  verificationStatus: VerificationStatus
  summary: string
  description: string
  historicalContext?: string
  significance?: string
  /** Points of disagreement between sources; attributed in the text. */
  disputes?: string[]
  relatedPeople: string[]
  relatedLocations: string[]
  sourceIds: string[]
  /** Course lessons that explain this event; the single source of truth. */
  relatedLessons?: EventLessonRef[]
  featured?: boolean
  image?: EventImage
}
