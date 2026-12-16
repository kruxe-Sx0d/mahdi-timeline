import fs from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { horizonData } from '../data/horizon'
import { horizonDeepIds } from '../data/horizonDeep'
import type { HorizonDeepLayer } from '../types/horizon'
import { validateHorizonDeep } from './dataValidation'
import { horizonDeepCoreText, horizonDeepReadingTime } from './readingTime'

const deepDir = path.join(process.cwd(), 'src', 'data', 'horizon', 'deep')
const layers = fs
  .readdirSync(deepDir)
  .filter((file) => file.endsWith('.json'))
  .sort()
  .map((file) => JSON.parse(fs.readFileSync(path.join(deepDir, file), 'utf8')) as HorizonDeepLayer)

const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length

describe('«افق مهدوی» layer three', () => {
  it('passes its own validation for the four targeted articles', () => {
    const result = validateHorizonDeep(horizonData, layers, horizonDeepIds)
    expect(result.errors).toEqual([])
    expect(result.warnings).toEqual([])
  })

  it('has one layer for every targeted article and matches the lazy loader', () => {
    expect(layers).toHaveLength(4)
    expect(layers.map((layer) => layer.id).sort()).toEqual([...horizonDeepIds].sort())
    for (const id of horizonDeepIds) {
      expect(horizonData.articles.some((article) => article.id === id)).toBe(true)
    }
  })

  it('keeps core prose inside 1,000–1,400 words and reading time inside 8–12 minutes', () => {
    for (const layer of layers) {
      const words = wordCount(horizonDeepCoreText(layer))
      expect(words).toBeGreaterThanOrEqual(1000)
      expect(words).toBeLessThanOrEqual(1400)
      expect(horizonDeepReadingTime(layer)).toBeGreaterThanOrEqual(8)
      expect(horizonDeepReadingTime(layer)).toBeLessThanOrEqual(12)
      expect(layer.terms.length).toBeGreaterThanOrEqual(5)
      expect(layer.terms.length).toBeLessThanOrEqual(7)
      expect(layer.sources.length).toBeGreaterThanOrEqual(5)
      expect(layer.sources.length).toBeLessThanOrEqual(8)
      expect(layer.sources.filter((source) => source.category === 'primary').length).toBeGreaterThanOrEqual(2)
      expect(layer.sources.filter((source) => source.category === 'secondary').length).toBeGreaterThanOrEqual(3)
      expect(layer.perspectives.length).toBeGreaterThanOrEqual(2)
      expect(layer.questions.length).toBeGreaterThanOrEqual(3)
      expect(layer.questions.length).toBeLessThanOrEqual(5)
      expect(layer.guidedReading.map((group) => group.key).sort()).toEqual([
        'primary',
        'reference',
        'secondary',
      ])
    }
  })

  it('resolves every inline citation marker to a source in the layer', () => {
    for (const layer of layers) {
      const sourceIds = new Set(layer.sources.map((source) => source.id))
      const paragraphs = [
        ...layer.sections.flatMap((section) => section.paragraphs),
        ...layer.criticalEvaluation,
      ]
      for (const paragraph of paragraphs) {
        for (const match of paragraph.text.matchAll(/\{\{([a-z0-9-]+)\}\}/g)) {
          expect(sourceIds.has(match[1])).toBe(true)
        }
      }
    }
  })

  it('reports unknown markers, duplicate source ids and missing targeted layers', () => {
    const broken = JSON.parse(JSON.stringify(layers)) as HorizonDeepLayer[]
    broken[0].sections[0].paragraphs[0].text += ' {{no-such-source}}'
    broken[0].sources[1].id = broken[0].sources[0].id
    const result = validateHorizonDeep(horizonData, broken, horizonDeepIds)
    const message = result.errors.join('\n')
    expect(message).toContain('does not resolve to a source id')
    expect(message).toContain('duplicate source id')

    const missing = validateHorizonDeep(horizonData, layers.slice(0, 3), horizonDeepIds)
    expect(missing.errors.join('\n')).toContain('missing layer for the targeted article')
  })
})
