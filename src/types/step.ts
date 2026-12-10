/** One lesson of the seven-step course on the history of the Occultation. */

export interface StepSection {
  heading: string
  paragraphs: string[]
}

export interface StepChronologyEntry {
  /** A display string such as "۲۶۰ ق / ۸۷۴ م"; not used for ordering. */
  date: string
  label: string
}

export interface Step {
  id: string
  /** 1-based position in the course. */
  order: number
  title: string
  subtitle: string
  /** Rough reading time in minutes for the lesson text. */
  durationMinutes: number
  intro: string
  objectives: string[]
  sections: StepSection[]
  chronology: StepChronologyEntry[]
  takeaways: string[]
  terms: string[]
  events: string[]
  articles: string[]
  sources: string[]
}
