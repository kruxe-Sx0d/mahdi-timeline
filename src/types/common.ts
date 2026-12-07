/** Shared vocabulary for every historical dataset. */

/**
 * How precisely a date is reported.
 * `unknown` is used when no reliable dating can be established; such records are
 * kept out of the chronological ordering instead of being given a made-up year.
 */
export type DatePrecision = 'day' | 'month' | 'year' | 'range' | 'century' | 'unknown'

/** How reliable the reported date is — independent of whether the event happened. */
export type DateReliability = 'exact' | 'approximate' | 'disputed' | 'unknown'

/** How well the occurrence itself is documented. */
export type Confidence = 'well-documented' | 'traditionally-reported' | 'disputed' | 'uncertain'

/** Whether the record was checked against a fetched source. */
export type VerificationStatus = 'verified' | 'needs_verification'

export type SourceType = 'primary' | 'classical' | 'academic' | 'encyclopedia'

/** An alternative dating reported by a specific source. */
export interface DateAlternative {
  /** Persian label, e.g. "روایت ابن خلکان". */
  label: string
  hijri?: string
  gregorian?: string
  /** Source that reports this alternative. */
  sourceId?: string
}

export interface HistoricalDate {
  hijri: string | null
  gregorian: string | null
  /** Numeric Gregorian year used for ordering only; never displayed as a date. */
  sortYear: number | null
  precision: DatePrecision
  alternatives: DateAlternative[]
}

/** A dated fact about a person (birth, death, start/end of a deputyship). */
export interface DatedFact extends HistoricalDate {
  reliability: DateReliability
}
