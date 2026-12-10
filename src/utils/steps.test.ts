import { describe, expect, it } from 'vitest'

import { datasets } from '../data/index'
import { sortedSteps, steps } from '../data/steps'
import { learningPath } from '../lib/learningPath'
import { validateSteps } from './dataValidation'

describe('seven-step course', () => {
  it('has seven lessons with consecutive order', () => {
    expect(steps).toHaveLength(7)
    expect(sortedSteps.map((step) => step.order)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(new Set(steps.map((step) => step.id)).size).toBe(steps.length)
  })

  it('passes step validation', () => {
    const result = validateSteps(steps, datasets)
    expect(result.errors).toEqual([])
    expect(result.warnings).toEqual([])
  })

  it('keeps the learning path in sync with the lessons', () => {
    expect(learningPath).toHaveLength(7)
    expect(learningPath.map((entry) => entry.stepId)).toEqual(sortedSteps.map((step) => step.id))
    // The hub uses short labels; each must be a prefix of the full lesson title.
    learningPath.forEach((entry, index) => {
      expect(sortedSteps[index].title.startsWith(entry.title)).toBe(true)
    })
  })

  it('reports broken cross-references and duplicate orders', () => {
    const broken = [
      {
        ...steps[0],
        order: steps[1].order,
        terms: ['missing-term'],
        sources: ['missing-source'],
        sections: [],
      },
      ...steps.slice(1),
    ]
    const result = validateSteps(broken, datasets)
    expect(result.errors.length).toBeGreaterThan(0)
    expect(result.errors.join('\n')).toContain('missing-term')
    expect(result.errors.join('\n')).toContain('missing-source')
  })

  it('every lesson carries objectives, chronology and sources', () => {
    for (const step of steps) {
      expect(step.objectives.length).toBeGreaterThanOrEqual(2)
      expect(step.chronology.length).toBeGreaterThan(0)
      expect(step.takeaways.length).toBeGreaterThan(0)
      expect(step.sources.length).toBeGreaterThan(0)
    }
  })
})
