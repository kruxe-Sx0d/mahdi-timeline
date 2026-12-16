import type { HorizonMainLayer } from '../types/horizon'

/**
 * Layer 2 («متن اصلی») of the eight «افق مهدوی» articles. Each article has its
 * own JSON file, loaded with a dynamic import so the main bundle only carries
 * the small lookup table below and the long text arrives when it is selected.
 */
const loaders: Record<string, () => Promise<{ default: unknown }>> = {
  'what-is-civilization': () => import('./horizon/main/article-01.json'),
  'justice-and-the-desired-society': () => import('./horizon/main/article-02.json'),
  'reform-revolution-social-change': () => import('./horizon/main/article-03.json'),
  'peoples-role-in-history': () => import('./horizon/main/article-04.json'),
  'how-domination-and-colonialism-work': () => import('./horizon/main/article-05.json'),
  'enemy-awareness-vs-enemy-making': () => import('./horizon/main/article-06.json'),
  'waiting-and-social-responsibility': () => import('./horizon/main/article-07.json'),
  'from-belief-to-action': () => import('./horizon/main/article-08.json'),
}

export const horizonMainIds = Object.keys(loaders)

const cache = new Map<string, HorizonMainLayer>()

export async function loadHorizonMainLayer(id: string): Promise<HorizonMainLayer | undefined> {
  const cached = cache.get(id)
  if (cached) return cached
  const loader = loaders[id]
  if (!loader) return undefined
  const module = await loader()
  const layer = module.default as HorizonMainLayer
  cache.set(id, layer)
  return layer
}
