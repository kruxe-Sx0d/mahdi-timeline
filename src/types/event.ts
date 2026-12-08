import type { Confidence, DateReliability, HistoricalDate, VerificationStatus } from './common'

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
  featured?: boolean
  image?: EventImage
}
