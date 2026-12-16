import type { Article, GlossaryTerm } from '../types/content'
import type { HorizonArticle, HorizonDeepLayer, HorizonMainLayer } from '../types/horizon'

/**
 * A conservative Persian reading-speed estimate: about 900 characters per
 * minute for long-form text. Reading times are derived from the stored text so
 * they can never drift away from the content.
 */
const CHARS_PER_MINUTE = 900

export function readingTimeMinutes(text: string): number {
  const characters = text.replace(/\s+/g, ' ').trim().length
  return Math.max(1, Math.round(characters / CHARS_PER_MINUTE))
}

export function articleText(article: Article): string {
  return [
    article.introduction,
    ...article.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
  ].join(' ')
}

export function articleReadingTime(article: Article): number {
  return readingTimeMinutes(articleText(article))
}

export function horizonArticleText(article: HorizonArticle): string {
  return [
    article.intro,
    ...article.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
    article.closing,
  ].join(' ')
}

export function horizonReadingTime(article: HorizonArticle): number {
  return readingTimeMinutes(horizonArticleText(article))
}

export function horizonMainText(layer: HorizonMainLayer): string {
  return [
    layer.intro,
    ...layer.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
  ].join(' ')
}

export function horizonMainReadingTime(layer: HorizonMainLayer): number {
  return readingTimeMinutes(horizonMainText(layer))
}

const CITATION_MARKER = /\{\{[a-z0-9-]+\}\}/g

/** Removes inline citation tokens before measuring or displaying prose. */
export function stripCitationMarkers(text: string): string {
  return text.replace(CITATION_MARKER, ' ')
}

/** Core prose of a Layer 3 study: introduction, scope, sections and critical evaluation. */
export function horizonDeepCoreText(layer: HorizonDeepLayer): string {
  return [
    layer.intro,
    layer.centralQuestion,
    layer.scope,
    ...layer.sections.flatMap((section) => [
      section.heading,
      ...section.paragraphs.map((paragraph) => paragraph.text),
    ]),
    ...layer.criticalEvaluation.map((paragraph) => paragraph.text),
  ]
    .map(stripCitationMarkers)
    .join(' ')
}

/** Complete Layer 3 prose used for the reading-time estimate. */
export function horizonDeepText(layer: HorizonDeepLayer): string {
  return [
    horizonDeepCoreText(layer),
    ...layer.terms.flatMap((term) => [term.term, term.definition, term.usage, term.contrast]),
    ...layer.perspectives.flatMap((perspective) => [
      perspective.name,
      perspective.argument,
      perspective.evidence,
      perspective.criticism,
    ]),
    ...layer.questions.flatMap((question) => [question.question, question.note ?? '']),
    ...layer.guidedReading.flatMap((group) => [group.heading, group.note]),
  ].join(' ')
}

export function horizonDeepReadingTime(layer: HorizonDeepLayer): number {
  return readingTimeMinutes(horizonDeepText(layer))
}

export function termText(term: GlossaryTerm): string {
  return [term.term, term.definition, term.historicalContext].join(' ')
}
