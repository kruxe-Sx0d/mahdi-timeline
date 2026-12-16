/** Data model for «افق مهدوی» — the analytical and opinion section (Layer 1). */

import type { CourseId } from './course'

export type HorizonAxisId = 'civilization' | 'revolution' | 'resistance' | 'expectation'

/** Internal audit confidence for a reference. Never rendered in the public UI. */
export type HorizonReferenceConfidence = 'high' | 'medium' | 'low'

export interface HorizonReference {
  title: string
  author: string
  /** Publication or edition detail, when it is known with confidence. */
  publication?: string
  confidence: HorizonReferenceConfidence
}

export interface HorizonSection {
  heading: string
  paragraphs: string[]
}

export interface HorizonLessonLink {
  course: CourseId
  lessonId: string
}

/** Genuine cross-links to the historical sections of the site. */
export interface HorizonRelated {
  lessons?: HorizonLessonLink[]
  articles?: string[]
  events?: string[]
}

export interface HorizonArticle {
  /** URL slug: `/horizon/:id`. */
  id: string
  /** Reading order across the whole section, 1–8. */
  order: number
  axis: HorizonAxisId
  title: string
  /** One-line summary shown on the landing cards. */
  summary: string
  /** 25–40 word opening paragraph. */
  intro: string
  /** Body: 300–400 Persian words across 2–3 sections. */
  sections: HorizonSection[]
  /** The highlighted «ایدهٔ کلیدی» box (one or two sentences). */
  keyIdea: string
  /** Short closing paragraph. */
  closing: string
  /** One reflective question for the «بیندیشید» box. */
  reflection: string
  references: HorizonReference[]
  related?: HorizonRelated
}

/** One image placed inside the main text of an article (Layer 2). */
export interface HorizonMainImage {
  /** Manifest image id in src/data/images.json. */
  imageId: string
  /** 1-based section index in the main text. */
  section: number
  /** 1-based paragraph index inside the section; the figure sits before it. */
  beforeParagraph: number
  /** Optional caption override shown under the image. */
  caption?: string
}

/** Layer 2 («متن اصلی») of a Horizon article, loaded lazily. */
export interface HorizonMainLayer {
  /** Matches the article slug. */
  id: string
  /** Short opening that links the reader back to the Layer 1 summary. */
  intro: string
  /** Four to six headed sections; the last one closes the argument. */
  sections: HorizonSection[]
  /** Inline images placed beside the paragraphs they explain. */
  images: HorizonMainImage[]
  /** Additional references on top of the Layer 1 list. */
  references?: HorizonReference[]
}

export interface HorizonAxis {
  id: HorizonAxisId
  order: number
  title: string
  description: string
}

export interface HorizonObjection {
  question: string
  answer: string
}

export interface HorizonData {
  /** UI label that marks this section as analytical and opinion-based. */
  label: string
  title: string
  subtitle: string
  /** Central thesis of the whole section. */
  thesis: string
  introduction: string
  axes: HorizonAxis[]
  objections: HorizonObjection[]
  articles: HorizonArticle[]
}
