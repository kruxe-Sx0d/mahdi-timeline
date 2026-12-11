/**
 * Browser check for the historical geography map (Session 3B).
 * Run with `npx vite preview --host 127.0.0.1 --port 5351` and Chrome on 9222.
 */
import { readFileSync } from 'node:fs'

const BASE = 'http://127.0.0.1:5351'
const CDP = 'http://127.0.0.1:9222'

const places = JSON.parse(readFileSync(new URL('../src/data/places.json', import.meta.url), 'utf8'))
const mapped = places.filter((place) => place.geography?.verificationStatus === 'verified')
const unmapped = places.filter((place) => !place.geography)

const results = []
const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`)
}

const targets = await (await fetch(`${CDP}/json/list`)).json()
const page = targets.find((target) => target.type === 'page')
if (!page) throw new Error('no page target')
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((resolve, reject) => {
  ws.onopen = resolve
  ws.onerror = reject
})

let nextId = 1
const pending = new Map()
const requested = []
ws.onmessage = (message) => {
  const data = JSON.parse(message.data)
  if (data.id && pending.has(data.id)) {
    const { resolve, reject } = pending.get(data.id)
    pending.delete(data.id)
    if (data.error) reject(new Error(data.error.message))
    else resolve(data.result)
  } else if (data.method === 'Network.requestWillBeSent') {
    requested.push(data.params.request.url)
  }
}
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = nextId++
    pending.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params }))
  })

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const evaluate = async (expression) => {
  const { result, exceptionDetails } = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  })
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? 'evaluate failed')
  return result.value
}
const waitFor = async (expression, timeout = 7000) => {
  const started = Date.now()
  while (Date.now() - started < timeout) {
    if (await evaluate(`Boolean(${expression})`)) return true
    await sleep(70)
  }
  return false
}
const goto = async (path) => {
  await send('Page.navigate', { url: `${BASE}${path}` })
  await waitFor(`document.readyState === 'complete' && document.querySelector('h1')`, 9000)
  await sleep(350)
}
const setViewport = (width, height) =>
  send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 })

await send('Page.enable')
await send('Runtime.enable')
await send('Network.enable')
await setViewport(1280, 900)

// --- Lazy loading ---------------------------------------------------------
requested.length = 0
await goto('/timeline')
await sleep(400)
const timelineRequests = [...requested]
record(
  'the timeline does not download the map chunks',
  !timelineRequests.some((url) => /HistoricalMap|MapPage|region-land/.test(url)),
  `${timelineRequests.filter((url) => url.includes('/assets/')).length} scripts`,
)

requested.length = 0
await goto('/map')
await waitFor(`document.querySelector('[data-marker]')`, 9000)
await sleep(400)
const mapRequests = [...requested]
record(
  'the map page downloads the map chunk only when opened',
  mapRequests.some((url) => /HistoricalMap/.test(url)) && mapRequests.some((url) => /MapPage/.test(url)),
  `${mapRequests.filter((url) => url.includes('/assets/')).length} scripts`,
)

// --- Map rendering --------------------------------------------------------
record('map page shows its heading', (await evaluate(`document.querySelector('h1')?.textContent`))?.includes('روی نقشه'))
const mapState = await evaluate(`(() => {
  const markers = [...document.querySelectorAll('[data-marker]')]
  return {
    markers: markers.length,
    labels: markers.map((m) => m.getAttribute('aria-label')),
    landPaths: document.querySelectorAll('svg path').length,
    hasZoom: Boolean(document.querySelector('[aria-label="بزرگ‌نمایی نقشه"]')),
    hasReset: Boolean(document.querySelector('[aria-label="بازگشت به نمای کامل"]')),
    coastlines: document.querySelector('svg')?.outerHTML.includes('var(--map-land)') ?? false,
  }
})()`)
record('the local basemap draws land polygons', mapState.landPaths >= 1, `${mapState.landPaths} paths`)
record('verified places become markers', mapState.markers === mapped.length, `${mapState.markers}/${mapped.length}`)
record('pan and zoom controls are labelled', mapState.hasZoom && mapState.hasReset)

// --- Place selection ------------------------------------------------------
await evaluate(`(() => {
  const marker = [...document.querySelectorAll('[data-marker]')].find((m) => m.getAttribute('aria-label').includes('سامرا'))
  marker?.click()
})()`)
await waitFor(`document.querySelector('aside')?.innerText.includes('سُرّ من رأی')`, 4000)
const placePanel = await evaluate(`(() => {
  const aside = document.querySelector('aside')
  const text = aside ? aside.innerText : ''
  return {
    historicalName: text.includes('سُرّ من رأی'),
    modernName: text.includes('استان صلاح'),
    events: aside ? aside.querySelectorAll('button').length : 0,
    lessons: text.includes('درس‌های مرتبط'),
    mapState: location.search,
  }
})()`)
record('selecting a place opens its panel', placePanel.historicalName && placePanel.modernName, placePanel.mapState)
record('the place panel lists its events and lessons', placePanel.events > 0 && placePanel.lessons)

const firstEventButton = await evaluate(`(() => {
  const aside = document.querySelector('aside')
  const button = [...aside.querySelectorAll('button')].find((b) => b.textContent.length > 30)
  if (!button) return null
  const text = button.textContent
  button.click()
  return text
})()`)
await sleep(500)
const eventPanel = await evaluate(`(() => {
  const text = document.querySelector('aside')?.innerText ?? ''
  const link = document.querySelector('aside a[href^="/timeline/"]')
  return {
    hasTitle: text.includes('رویداد تاریخی'),
    hasDate: text.includes('اعتبار تاریخ'),
    link: link ? link.getAttribute('href') : null,
    search: location.search,
  }
})()`)
record('selecting an event opens its panel with a detail link', eventPanel.hasTitle && eventPanel.hasDate && Boolean(eventPanel.link), `${eventPanel.link} (${firstEventButton?.slice(0, 30)})`)

await evaluate(`document.querySelector('aside a[href^="/timeline/"]')?.click()`)
await sleep(700)
const eventPage = await evaluate(`({ path: location.pathname, title: document.querySelector('h1')?.textContent ?? '' })`)
record('the event link opens the existing event page', eventPage.path === eventPanel.link, `${eventPage.path}`)

const backToMap = await evaluate(`(() => {
  const link = [...document.querySelectorAll('a')].find((a) => a.getAttribute('href')?.startsWith('/map?place='))
  if (!link) return null
  link.click()
  return link.getAttribute('href')
})()`)
await sleep(800)
record('the event page links its place back to the map', Boolean(backToMap) && (await evaluate('location.pathname')) === '/map', String(backToMap))

// --- Approximate marker and unmapped place --------------------------------
await goto('/map')
const kufa = await evaluate(`(() => {
  const marker = [...document.querySelectorAll('[data-marker]')].find((m) => m.getAttribute('aria-label').includes('کوفه'))
  if (!marker) return null
  const label = marker.getAttribute('aria-label')
  marker.click()
  return label
})()`)
await sleep(500)
record('an approximate place says so', String(kufa).includes('موقعیت تقریبی'), String(kufa))
const approximateNote = await evaluate(`document.querySelector('aside')?.innerText.includes('موقعیت تقریبی')`)
record('the place panel shows the approximate note', Boolean(approximateNote))

const listState = await evaluate(`(() => {
  const section = document.querySelector('[aria-labelledby="places-list-heading"]')
  if (!section) return null
  const cards = [...section.querySelectorAll('li[id^="place-"]')]
  const radwa = section.querySelector('#place-mount-radwa')
  return {
    cards: cards.length,
    radwa: Boolean(radwa),
    radwaMapButton: radwa ? Boolean(radwa.querySelector('button')) : null,
    mapButtons: section.querySelectorAll('button').length,
    eventLinks: section.querySelectorAll('a[href^="/timeline/"]').length,
  }
})()`)
record('the list alternative lists every place', listState?.cards === places.length, `${listState?.cards}/${places.length}`)
record('an unmapped place stays in the list without a map button', Boolean(listState?.radwa) && listState?.radwaMapButton === false, `unmapped: ${unmapped.map((p) => p.name).join(', ')}`)
record('the list links events to their pages', (listState?.eventLinks ?? 0) > 20, `${listState?.eventLinks} links`)

// --- Filters and search ---------------------------------------------------
await goto('/map?period=p2-askari')
const periodFiltered = await evaluate(`({
  url: location.search,
  count: document.querySelector('[aria-live="polite"]')?.innerText ?? '',
  markers: document.querySelectorAll('[data-marker]').length,
})`)
record('the period filter applies through the url', periodFiltered.url.includes('p2-askari') && periodFiltered.markers === mapped.length, `${periodFiltered.count.trim().slice(0, 40)}`)

await goto('/map?period=p2-askari&category=doctrine')
const combined = await evaluate(`document.querySelector('[aria-live="polite"]')?.innerText ?? ''`)
record('period and category filters work together', combined.trim().length > 0, combined.trim().slice(0, 50))

await goto('/map?placeFilter=nishapur')
const placeFiltered = await evaluate(`(() => {
  const section = document.querySelector('[aria-labelledby="places-list-heading"]')
  const nishapur = section.querySelector('#place-nishapur')
  const kufa = section.querySelector('#place-kufa')
  return {
    nishapurEvents: nishapur ? nishapur.querySelectorAll('a[href^="/timeline/"]').length : 0,
    kufaEvents: kufa ? kufa.querySelectorAll('a[href^="/timeline/"]').length : 0,
    markers: document.querySelectorAll('[data-marker]').length,
  }
})()`)
record('the place filter narrows events but keeps every place', placeFiltered.nishapurEvents > 0 && placeFiltered.kufaEvents === 0 && placeFiltered.markers === mapped.length, JSON.stringify(placeFiltered))

await goto('/map')
await evaluate(`(() => {
  const input = document.getElementById('map-search')
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
  setter.call(input, 'سامرا')
  input.dispatchEvent(new Event('input', { bubbles: true }))
})()`)
await sleep(600)
const searchState = await evaluate(`(() => {
  const aside = document.querySelector('aside')
  return {
    url: location.search,
    text: aside?.innerText ?? '',
    buttons: aside ? aside.querySelectorAll('button').length : 0,
  }
})()`)
record('place search finds a place by name', searchState.url.includes('q=') && searchState.text.includes('سامرا'), searchState.text.slice(0, 40))

// --- Responsive, themes, accessibility ------------------------------------
for (const [width, height] of [
  [1280, 900],
  [390, 844],
]) {
  await setViewport(width, height)
  for (const path of ['/map', '/map?place=samarra']) {
    await goto(path)
    const overflow = await evaluate(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)
    record(`no horizontal overflow at ${width}px on ${path}`, overflow <= 1, `${overflow}px`)
  }
  await goto('/map')
  const layout = await evaluate(`(() => {
    const map = document.querySelector('[aria-label^="نقشه تعاملی"]')
    const aside = document.querySelector('aside')
    if (!map || !aside) return null
    const a = map.getBoundingClientRect()
    const b = aside.getBoundingClientRect()
    const overlapWidth = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
    const overlapHeight = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
    return { overlap: Math.round(overlapWidth * overlapHeight), mapWidth: Math.round(a.width), panelWidth: Math.round(b.width) }
  })()`)
  record(`the panel never covers the map at ${width}px`, Boolean(layout) && layout.overlap === 0, JSON.stringify(layout))
}

await setViewport(1280, 900)
await goto('/map')
const darkMap = await evaluate(`getComputedStyle(document.documentElement).getPropertyValue('--map-land')`)
await evaluate(`document.querySelector('[aria-label*="پوسته"]')?.click()`)
await sleep(400)
const lightMap = await evaluate(`getComputedStyle(document.documentElement).getPropertyValue('--map-land')`)
record('both themes define map colours', darkMap.trim() !== '' && lightMap.trim() !== '' && darkMap !== lightMap, `${darkMap.trim()} / ${lightMap.trim()}`)
await evaluate(`document.querySelector('[aria-label*="پوسته"]')?.click()`)
await sleep(300)

const keyboard = await evaluate(`(() => {
  const marker = document.querySelector('[data-marker]')
  if (!marker) return false
  marker.focus()
  return document.activeElement === marker
})()`)
record('markers can take keyboard focus', keyboard)

const leaked = await evaluate(`(() => {
  const tokens = ['نیازمند بازبینی', 'تأیید نشده', 'needs_verification', 'verificationStatus', 'تأییدشده']
  const text = document.body.innerText
  return tokens.filter((token) => text.includes(token))
})()`)
record('no internal research wording on the map page', leaked.length === 0, leaked.join(', '))

const navLink = await evaluate(`Boolean(document.querySelector('a[href="/map"]'))`)
record('the main navigation links to the map', navLink)

// --- Screenshots ----------------------------------------------------------
const fs = await import('node:fs')
for (const [width, height, name] of [
  [1280, 900, 'map-1280'],
  [390, 844, 'map-390'],
]) {
  await setViewport(width, height)
  await goto('/map?place=samarra')
  const metrics = await send('Page.getLayoutMetrics')
  const full = Math.min(metrics.cssContentSize.height, 2600)
  const shot = await send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width, height: full, scale: 1 },
  })
  fs.writeFileSync(`/tmp/${name}.png`, Buffer.from(shot.data, 'base64'))
}

const failed = results.filter((entry) => !entry.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
if (failed.length > 0) process.exitCode = 1
ws.close()
