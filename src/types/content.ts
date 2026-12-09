/** Learning material: articles, glossary terms and short historical facts. */

export type ContentLevel = 'beginner' | 'intermediate' | 'advanced'

export type ArticleCategory = 'foundations' | 'background' | 'scholarship'

export interface ArticleSection {
  heading: string
  paragraphs: string[]
}

export interface Article {
  id: string
  title: string
  subtitle?: string
  category: ArticleCategory
  level: ContentLevel
  /** One or two sentences used on cards and in search results. */
  summary: string
  /** Opening paragraph, shown before the first section. */
  introduction: string
  sections: ArticleSection[]
  relatedEvents: string[]
  relatedPeople: string[]
  relatedArticles: string[]
  relatedTerms: string[]
  sourceIds: string[]
  /** Optional photograph from the image manifest (see images.json). */
  imageId?: string
}

export interface GlossaryTerm {
  id: string
  term: string
  englishTerm?: string
  definition: string
  /** Why the term matters in the history of Mahdism. */
  historicalContext: string
  relatedTerms: string[]
  relatedArticles: string[]
  sourceIds: string[]
}

export interface HistoricalFact {
  id: string
  title: string
  content: string
  relatedPeriod?: string
  relatedEvents: string[]
  relatedArticles: string[]
  sourceIds: string[]
}
