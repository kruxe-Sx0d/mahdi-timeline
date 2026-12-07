export interface Period {
  id: string
  title: string
  englishTitle: string
  /** Persian display range, e.g. "۲۶۰ تا ۳۲۹ ق". */
  hijriRange: string
  gregorianRange: string
  /** Used for grouping/sorting only. */
  startYear: number
  endYear: number
  summary: string
  order: number
}
