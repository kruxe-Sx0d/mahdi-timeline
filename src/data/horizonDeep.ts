import type { HorizonDeepLayer } from '../types/horizon'

/**
 * Layer 3 («مطالعه عمیق‌تر») of the «افق مهدوی» articles. Each study has its
 * own JSON file, loaded with a dynamic import so the main bundle only carries
 * the small lookup table below and the long study arrives when selected.
 */
const loaders: Record<string, () => Promise<{ default: unknown }>> = {
  'what-is-civilization': () => import('./horizon/deep/article-01.json'),
  'justice-and-the-desired-society': () => import('./horizon/deep/article-02.json'),
  'reform-revolution-social-change': () => import('./horizon/deep/article-03.json'),
  'peoples-role-in-history': () => import('./horizon/deep/article-04.json'),
}

export const horizonDeepIds = Object.keys(loaders)

const cache = new Map<string, HorizonDeepLayer>()

export async function loadHorizonDeepLayer(id: string): Promise<HorizonDeepLayer | undefined> {
  const cached = cache.get(id)
  if (cached) return cached
  const loader = loaders[id]
  if (!loader) return undefined
  const module = await loader()
  const layer = module.default as HorizonDeepLayer
  cache.set(id, layer)
  return layer
}
