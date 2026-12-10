import type { Step } from '../types/step'

import stepsJson from './steps.json'

/**
 * The seven lessons are kept out of `data/index.ts` on purpose: the main bundle
 * must not carry the full lesson text. Only the lazy `/learn/steps/:stepId`
 * route imports this module.
 */
export const steps = stepsJson as unknown as Step[]

export const sortedSteps = [...steps].sort((a, b) => a.order - b.order)

export const stepById = new Map(steps.map((step) => [step.id, step]))
