import fs from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { articles, datasets, events, images } from '../data/index'
import { validateDatasets } from './dataValidation'

const imageDir = path.join(process.cwd(), 'public', 'images')

describe('image manifest', () => {
  it('has unique ids and unique files', () => {
    const ids = images.map((image) => image.id)
    const files = images.map((image) => image.file)
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(files).size).toBe(files.length)
  })

  it('points every entry to a real local file', () => {
    for (const image of images) {
      expect(fs.existsSync(path.join(process.cwd(), 'public', image.file))).toBe(true)
    }
  })

  it('lists every file that is shipped in public/images', () => {
    const shipped = fs.readdirSync(imageDir).map((file) => `/images/${file}`)
    const credited = new Set(images.map((image) => image.file))
    const orphans = shipped.filter((file) => !credited.has(file))
    expect(orphans).toEqual([])
  })

  it('records creator, license and the archive page for every image', () => {
    for (const image of images) {
      expect(image.creator.trim().length).toBeGreaterThan(0)
      expect(image.license.trim().length).toBeGreaterThan(0)
      expect(image.sourceUrl.startsWith('https://')).toBe(true)
      expect(image.alt.trim().length).toBeGreaterThan(0)
      expect(image.caption.trim().length).toBeGreaterThan(0)
    }
  })

  it('stays within the size budget for the newly added files', () => {
    const added = images.filter((image) => image.licenseVerified)
    const bytes = added.reduce((sum, image) => sum + (image.bytes ?? 0), 0)
    expect(added.length).toBeGreaterThanOrEqual(30)
    expect(bytes).toBeLessThan(15 * 1024 * 1024)
    for (const image of added) {
      expect((image.bytes ?? 0) / 1024).toBeLessThan(250)
    }
  })

  it('keeps event and article image references resolvable', () => {
    const files = new Set(images.map((image) => image.file))
    const ids = new Set(images.map((image) => image.id))
    for (const event of events) {
      if (event.image) expect(files.has(event.image.src)).toBe(true)
    }
    for (const article of articles) {
      if (article.imageId) expect(ids.has(article.imageId)).toBe(true)
    }
  })

  it('rejects an event image without a credits entry', () => {
    const data = JSON.parse(JSON.stringify(datasets)) as typeof datasets
    data.events[0].image = {
      src: '/images/not-in-manifest.webp',
      alt: 'x',
      credit: 'x',
      license: 'x',
    }
    const { errors } = validateDatasets(data)
    expect(errors.some((error) => error.includes('has no entry in images.json'))).toBe(true)
  })

  it('rejects an article that points to an unknown photo', () => {
    const data = JSON.parse(JSON.stringify(datasets)) as typeof datasets
    data.articles[0].imageId = 'missing-image'
    const { errors } = validateDatasets(data)
    expect(errors.some((error) => error.includes('unknown imageId'))).toBe(true)
  })
})
