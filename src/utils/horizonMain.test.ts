import fs from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { horizonData } from '../data/horizon'
import { horizonMainIds } from '../data/horizonMain'
import { datasets } from '../data/index'
import type { HorizonMainLayer } from '../types/horizon'
import { validateHorizonMain } from './dataValidation'
import { horizonMainReadingTime } from './readingTime'

const mainDir = path.join(process.cwd(), 'src', 'data', 'horizon', 'main')
const layers = fs
  .readdirSync(mainDir)
  .filter((file) => file.endsWith('.json'))
  .sort()
  .map((file) => JSON.parse(fs.readFileSync(path.join(mainDir, file), 'utf8')) as HorizonMainLayer)

describe('«افق مهدوی» layer two', () => {
  it('passes its own validation', () => {
    const result = validateHorizonMain(horizonData, layers, datasets)
    expect(result.errors).toEqual([])
    expect(result.warnings).toEqual([])
  })

  it('has one layer for every article and matches the lazy loader', () => {
    const articleIds = horizonData.articles.map((article) => article.id).sort()
    expect(layers).toHaveLength(8)
    expect(layers.map((layer) => layer.id).sort()).toEqual(articleIds)
    expect([...horizonMainIds].sort()).toEqual(articleIds)
    for (const layer of layers) {
      expect(layer.intro.split(/\s+/).filter(Boolean).length).toBeGreaterThanOrEqual(25)
      expect(layer.sections.length).toBeGreaterThanOrEqual(4)
      expect(layer.sections.length).toBeLessThanOrEqual(6)
    }
  })

  it('keeps every main text inside 650–850 words and 5–8 minutes', () => {
    for (const layer of layers) {
      const words =
        layer.intro.split(/\s+/).filter(Boolean).length +
        layer.sections
          .flatMap((section) => section.paragraphs)
          .join(' ')
          .split(/\s+/)
          .filter(Boolean).length
      expect(words).toBeGreaterThanOrEqual(650)
      expect(words).toBeLessThanOrEqual(850)
      expect(horizonMainReadingTime(layer)).toBeGreaterThanOrEqual(5)
      expect(horizonMainReadingTime(layer)).toBeLessThanOrEqual(8)
    }
  })

  it('uses 12–16 unique manifest images per section with full credits', () => {
    const imageIds = layers.flatMap((layer) => layer.images.map((image) => image.imageId))
    expect(imageIds.length).toBeGreaterThanOrEqual(12)
    expect(imageIds.length).toBeLessThanOrEqual(16)
    expect(new Set(imageIds).size).toBe(imageIds.length)
    for (const layer of layers) {
      expect(layer.images.length).toBeGreaterThanOrEqual(1)
      for (const image of layer.images) {
        const entry = datasets.images.find((candidate) => candidate.id === image.imageId)
        expect(entry).toBeDefined()
        expect(entry?.alt.trim().length).toBeGreaterThan(0)
        expect((image.caption ?? entry?.caption ?? '').trim().length).toBeGreaterThan(0)
        expect(entry?.creator.trim().length).toBeGreaterThan(0)
        expect(entry?.sourceUrl.startsWith('https://')).toBe(true)
      }
    }
  })

  it('reports broken layers, unknown images and duplicate images', () => {
    const broken = JSON.parse(JSON.stringify(layers)) as HorizonMainLayer[]
    broken[0].sections = broken[0].sections.slice(0, 2)
    broken[0].images = [
      { imageId: 'missing-image', section: 1, beforeParagraph: 1 },
      { ...layers[1].images[0] },
    ]
    const result = validateHorizonMain(horizonData, broken, datasets)
    const message = result.errors.join('\n')
    expect(message).toContain('four to six sections')
    expect(message).toContain('unknown imageId')
    expect(message).toContain('already used')

    const missing = validateHorizonMain(horizonData, layers.slice(0, 7), datasets)
    expect(missing.errors.join('\n')).toContain('expected 8 layers')
    expect(missing.errors.join('\n')).toContain('missing layer')
  })
})
