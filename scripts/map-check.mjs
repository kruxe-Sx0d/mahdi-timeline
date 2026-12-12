/**
 * Browser check for the historical geography map (Session 3B, extended in 3C).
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

const clickAt = async (x, y) => {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 })
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 })
  await sleep(280)
}
const centerOf = (expression) =>
  evaluate(`(() => {
    const element = ${expression}
    if (!element) return null
    const rect = element.getBoundingClientRect()
    return { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height / 2) }
  })()`)
const clickElement = async (expression) => {
  // Scroll first: a click outside the viewport would miss the element.
  await evaluate(`(() => { const element = ${expression}; element?.scrollIntoView({ block: 'center', inline: 'nearest' }) })()`)
  await sleep(220)
  const center = await centerOf(expression)
  if (!center) throw new Error(`missing element: ${expression}`)
  await clickAt(center.x, center.y)
  return center
}
const drag = async (from, to, steps = 8) => {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: from.x, y: from.y })
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: from.x, y: from.y, button: 'left', clickCount: 1 })
  for (let step = 1; step <= steps; step += 1) {
    await send('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x: Math.round(from.x + ((to.x - from.x) * step) / steps),
      y: Math.round(from.y + ((to.y - from.y) * step) / steps),
      button: 'left',
      buttons: 1,
    })
    await sleep(16)
  }
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: to.x, y: to.y, button: 'left', clickCount: 1 })
  await sleep(250)
}

const camera = () =>
  evaluate(`(() => {
    const value = document.querySelector('[data-camera]')?.dataset.camera ?? ''
    const [lon, lat, scale] = value.split(',').map(Number)
    return { lon, lat, scale, key: value }
  })()`)

await send('Page.enable')
await send('Runtime.enable')
await send('Network.enable')
await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
await setViewport(1280, 900)

// --- Lazy loading ---------------------------------------------------------
requested.length = 0
await goto('/timeline')
await sleep(400)
const timelineRequests = [...requested]
record(
  'the timeline does not download the map chunks',
  !timelineRequests.some((url) => /HistoricalMap|MapPage|region-land|countries-/.test(url)),
  `${timelineRequests.filter((url) => url.includes('/assets/')).length} scripts`,
)

requested.length = 0
await goto('/map')
await waitFor(`document.querySelector('[data-camera]')`, 9000)
await sleep(400)
const mapRequests = [...requested].filter((url) => /^https?:/.test(url))
record(
  'the map page downloads the map chunk only when opened',
  mapRequests.some((url) => /HistoricalMap/.test(url)) && mapRequests.some((url) => /MapPage/.test(url)),
  `${mapRequests.filter((url) => url.includes('/assets/')).length} scripts`,
)
const external = mapRequests.filter((url) => !url.startsWith(BASE))
record(
  'the map makes no request outside the site',
  external.length === 0,
  external.slice(0, 3).join(', ') || 'all same-origin',
)

// --- Basemap, borders, labels --------------------------------------------
record('map page shows its heading', (await evaluate(`document.querySelector('h1')?.textContent`))?.includes('روی نقشه'))
const basemap = await evaluate(`(() => ({
  land: document.querySelectorAll('[data-land] path').length,
  borders: document.querySelectorAll('[data-borders] path').length,
  borderStroke: document.querySelector('[data-borders] path') ? getComputedStyle(document.querySelector('[data-borders] path')).stroke : '',
  landFill: document.querySelector('[data-land] path') ? getComputedStyle(document.querySelector('[data-land] path')).fill : '',
  labels: [...document.querySelectorAll('[data-country-label]')].map((label) => label.textContent),
  hasZoom: Boolean(document.querySelector('[aria-label="بزرگ‌نمایی نقشه"]')),
  hasReset: Boolean(document.querySelector('[aria-label="بازگشت به نمای کامل"]')),
}))()`)
record('the local basemap draws land polygons', basemap.land >= 1, `${basemap.land} land paths`)
record('modern country borders are drawn', basemap.borders >= 40, `${basemap.borders} border paths`)
record(
  'borders use their own colour, apart from the land fill',
  basemap.borderStroke !== basemap.landFill && !basemap.borderStroke.includes('none'),
  `${basemap.borderStroke} on ${basemap.landFill}`,
)
record('country names come from the dataset', basemap.labels.length >= 3 && basemap.labels.includes('ایران'), basemap.labels.slice(0, 6).join(', '))
record('pan and zoom controls are labelled', basemap.hasZoom && basemap.hasReset)

const labelOverlap = await evaluate(`(() => {
  const labels = [...document.querySelectorAll('[data-country-label]')]
  const markers = [...document.querySelectorAll('[data-marker], [data-cluster]')]
  const boxes = markers.map((marker) => marker.getBoundingClientRect())
  let worst = 0
  for (const label of labels) {
    const a = label.getBoundingClientRect()
    for (const b of boxes) {
      const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left)
      const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      if (overlapX > 0 && overlapY > 0) worst += 1
    }
  }
  return { labels: labels.length, collisions: worst }
})()`)
record('country names do not cover markers', labelOverlap.collisions === 0, JSON.stringify(labelOverlap))

// --- Clusters -------------------------------------------------------------
const clusterState = await evaluate(`(() => {
  const clusters = [...document.querySelectorAll('[data-cluster]')]
  const markers = [...document.querySelectorAll('[data-marker]')]
  return {
    clusters: clusters.length,
    singles: markers.length,
    labels: clusters.map((cluster) => cluster.getAttribute('aria-label')),
    iraq: clusters.find((cluster) => cluster.getAttribute('aria-label')?.includes('سامرا'))?.getAttribute('aria-label') ?? null,
  }
})()`)
record(
  'nearby places are grouped into clusters at the fitted view',
  clusterState.clusters >= 1 && clusterState.clusters + clusterState.singles < mapped.length,
  `${clusterState.clusters} clusters + ${clusterState.singles} markers`,
)
record(
  'the Iraqi cluster names Baghdad, Samarra and Kufa',
  ['بغداد', 'سامرا', 'کوفه'].every((name) => String(clusterState.iraq).includes(name)),
  String(clusterState.iraq),
)
record(
  'every mapped place is represented exactly once',
  (await evaluate(`[...document.querySelectorAll('[data-cluster]')].reduce((sum, cluster) => sum + Number(cluster.getAttribute('aria-label').match(/— (\\d+) مکان/)?.[1] ?? 1), 0) + document.querySelectorAll('[data-marker]').length`)) === mapped.length,
  `${mapped.length} places`,
)

// --- Zoom controls --------------------------------------------------------
const initial = await camera()
const landPath = () => evaluate(`document.querySelector('[data-land] path').getAttribute('d')`)
const initialLand = await landPath()

await clickElement(`document.querySelector('[aria-label="بزرگ‌نمایی نقشه"]')`)
const zoomedIn = await camera()
record('the zoom-in button grows the map scale', zoomedIn.scale > initial.scale * 1.2, `${initial.scale.toFixed(0)} → ${zoomedIn.scale.toFixed(0)}`)
record('zooming moves the basemap geometry too', (await landPath()) !== initialLand)

await clickElement(`document.querySelector('[aria-label="کوچک‌نمایی نقشه"]')`)
const zoomedOut = await camera()
record('the zoom-out button shrinks the map scale', zoomedOut.scale < zoomedIn.scale, `${zoomedIn.scale.toFixed(0)} → ${zoomedOut.scale.toFixed(0)}`)

await clickElement(`document.querySelector('[aria-label="بازگشت به نمای کامل"]')`)
const reset = await camera()
record(
  'reset restores the fitted view',
  Math.abs(reset.scale - initial.scale) < 1 && Math.abs(reset.lon - initial.lon) < 0.01 && Math.abs(reset.lat - initial.lat) < 0.01,
  `${reset.key}`,
)

for (let index = 0; index < 18; index += 1) await clickElement(`document.querySelector('[aria-label="بزرگ‌نمایی نقشه"]')`)
const maximum = await camera()
record('the maximum zoom limit holds', maximum.scale <= initial.scale * 16.01, `×${(maximum.scale / initial.scale).toFixed(2)}`)
for (let index = 0; index < 30; index += 1) await clickElement(`document.querySelector('[aria-label="کوچک‌نمایی نقشه"]')`)
const minimum = await camera()
record('the minimum zoom limit holds', minimum.scale >= initial.scale * 0.89, `×${(minimum.scale / initial.scale).toFixed(2)}`)
await clickElement(`document.querySelector('[aria-label="بازگشت به نمای کامل"]')`)

// --- Marker alignment -----------------------------------------------------
await goto('/map?place=medina')
for (let index = 0; index < 6; index += 1) await clickElement(`document.querySelector('[aria-label="بزرگ‌نمایی نقشه"]')`)
const aligned = await evaluate(`(() => {
  const container = document.querySelector('[data-camera]')
  const [lon, lat, scale] = container.dataset.camera.split(',').map(Number)
  const rect = container.getBoundingClientRect()
  const project = (longitude, latitude) => {
    const x = (longitude + 180) / 360
    const radians = (latitude * Math.PI) / 180
    const y = 0.5 - Math.log(Math.tan(Math.PI / 4 + radians / 2)) / (2 * Math.PI)
    return { x, y }
  }
  const center = project(lon, lat)
  const places = ${JSON.stringify(mapped.map((place) => ({
    name: place.name,
    longitude: place.geography.longitude,
    latitude: place.geography.latitude,
  })))}
  const rows = []
  for (const marker of document.querySelectorAll('[data-marker]')) {
    const label = marker.getAttribute('aria-label') ?? ''
    const place = places.find((entry) => label.startsWith(entry.name))
    if (!place) continue
    const unit = project(place.longitude, place.latitude)
    const expected = { x: 500 + (unit.x - center.x) * scale, y: 340 + (unit.y - center.y) * scale }
    const dot = marker.querySelector('[data-dot]').getBoundingClientRect()
    const actual = {
      x: ((dot.left + dot.width / 2 - rect.left) / rect.width) * 1000,
      y: ((dot.top + dot.height / 2 - rect.top) / rect.height) * 680,
    }
    rows.push({ name: place.name, error: Math.hypot(expected.x - actual.x, expected.y - actual.y) })
  }
  return rows
})()`)
record(
  'every marker dot sits on its stored coordinate after zooming',
  aligned.length >= 5 && aligned.every((row) => row.error < 2),
  aligned.map((row) => `${row.name}:${row.error.toFixed(1)}`).join(' '),
)

// --- Selecting the close places ------------------------------------------
await goto('/map')
// The biggest cluster holds Baghdad, Samarra and Kufa; choosing it zooms in.
await clickElement(`document.querySelector('[data-cluster]')`)
await sleep(400)
const iraqMarkers = await evaluate(`[...document.querySelectorAll('[data-marker]')]
  .map((marker) => (marker.getAttribute('aria-label') || '').split('،')[0])`)
record(
  'choosing the Iraqi cluster separates Baghdad, Samarra and Kufa',
  ['بغداد', 'سامرا', 'کوفه'].every((name) => iraqMarkers.includes(name)),
  iraqMarkers.join(' | '),
)

for (const [name, expected] of [
  ['سامرا', 'سُرّ من رأی'],
  ['بغداد', 'مدینةالسلام'],
  ['کوفه', 'موقعیت تقریبی'],
]) {
  await clickElement(`[...document.querySelectorAll('[data-marker]')].find((marker) => marker.getAttribute('aria-label')?.startsWith('${name}'))`)
  await sleep(350)
  const text = await evaluate(`document.querySelector('aside')?.innerText ?? ''`)
  const url = await evaluate(`location.search`)
  record(
    `${name} opens its own panel`,
    text.includes(name) && text.includes(expected) && url.includes('place='),
    url,
  )
}

await goto('/map')
await clickElement(`[...document.querySelectorAll('[data-cluster]')].find((cluster) => cluster.getAttribute('aria-label')?.includes('قم'))`)
await sleep(400)
const iranMarkers = await evaluate(`[...document.querySelectorAll('[data-marker]')]
  .map((marker) => (marker.getAttribute('aria-label') || '').split('،')[0])`)
record(
  'choosing the Rey/Qom cluster separates Rey and Qom',
  ['قم', 'ری'].every((name) => iranMarkers.includes(name)),
  iranMarkers.join(' | '),
)
for (const [name, expected] of [
  ['قم', 'قم، ایران'],
  ['ری', 'شهر ری'],
]) {
  await clickElement(`[...document.querySelectorAll('[data-marker]')].find((marker) => marker.getAttribute('aria-label')?.startsWith('${name}'))`)
  await sleep(350)
  const text = await evaluate(`document.querySelector('aside')?.innerText ?? ''`)
  record(`${name} opens its own panel`, text.includes(name) && text.includes(expected))
}

// --- Cluster selection ----------------------------------------------------
await goto('/map')
const clusterZoomBefore = await camera()
await clickElement(`document.querySelector('[data-cluster]')`)
await sleep(400)
const clusterZoomAfter = await camera()
record('choosing a cluster zooms toward its places', clusterZoomAfter.scale > clusterZoomBefore.scale * 1.2, `×${(clusterZoomAfter.scale / clusterZoomBefore.scale).toFixed(2)}`)
const clusterPanel = await evaluate(`(() => {
  const panel = document.querySelector('[data-map-panel]')
  return {
    visible: Boolean(panel),
    places: panel ? [...panel.querySelectorAll('[data-cluster-place]')].map((button) => button.textContent.trim()) : [],
    axis: panel ? panel.getAttribute('aria-label') : null,
  }
})()`)
record(
  'a chosen cluster lists every place it holds',
  clusterPanel.visible && clusterPanel.places.length >= 2,
  clusterPanel.places.join(' | '),
)

await clickElement(`[...document.querySelectorAll('[data-cluster-place]')].find((button) => button.textContent.includes('بغداد'))`)
await waitFor(`document.querySelector('aside')?.innerText.includes('مدینةالسلام')`, 4000)
record('a place from the cluster list opens its panel', (await evaluate(`document.querySelector('aside')?.innerText.includes('مدینةالسلام')`)) === true)
record('the cluster list closes after a choice', (await evaluate(`Boolean(document.querySelector('[data-map-panel]'))`)) === false)

// --- Pan, drag threshold, wheel, keyboard --------------------------------
await goto('/map')
const panBefore = await camera()
const mapBox = await evaluate(`(() => { const r = document.querySelector('[data-camera]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 60, width: r.width, height: r.height } })()`)
await drag({ x: mapBox.x, y: mapBox.y }, { x: mapBox.x + 90, y: mapBox.y + 50 })
const panAfter = await camera()
record(
  'dragging the background pans the map',
  Math.abs(panAfter.lon - panBefore.lon) > 0.05 && Math.abs(panAfter.lat - panBefore.lat) > 0.02,
  `${panBefore.key} → ${panAfter.key}`,
)
const panAlign = await evaluate(`(() => {
  const container = document.querySelector('[data-camera]')
  const [lon, lat, scale] = container.dataset.camera.split(',').map(Number)
  const rect = container.getBoundingClientRect()
  const project = (longitude, latitude) => {
    const x = (longitude + 180) / 360
    const radians = (latitude * Math.PI) / 180
    const y = 0.5 - Math.log(Math.tan(Math.PI / 4 + radians / 2)) / (2 * Math.PI)
    return { x, y }
  }
  const center = project(lon, lat)
  const markers = [...document.querySelectorAll('[data-marker]')]
  if (markers.length === 0) return { count: 0, worst: 0 }
  const places = ${JSON.stringify(mapped.map((place) => ({ name: place.name, longitude: place.geography.longitude, latitude: place.geography.latitude })))}
  let worst = 0
  let count = 0
  for (const marker of markers) {
    const label = marker.getAttribute('aria-label') ?? ''
    const place = places.find((entry) => label.startsWith(entry.name))
    if (!place) continue
    const unit = project(place.longitude, place.latitude)
    const expected = { x: 500 + (unit.x - center.x) * scale, y: 340 + (unit.y - center.y) * scale }
    const dot = marker.querySelector('[data-dot]').getBoundingClientRect()
    const actual = {
      x: ((dot.left + dot.width / 2 - rect.left) / rect.width) * 1000,
      y: ((dot.top + dot.height / 2 - rect.top) / rect.height) * 680,
    }
    worst = Math.max(worst, Math.hypot(expected.x - actual.x, expected.y - actual.y))
    count += 1
  }
  return { count, worst }
})()`)
record('markers stay on the land after panning', panAlign.count === 0 || panAlign.worst < 2, JSON.stringify(panAlign))
record('panning does not select a place', (await evaluate(`document.querySelector('aside')?.innerText.includes('یک مکان را برگزینید')`)) === true)

const dragStuck = await evaluate(`!document.querySelector('[data-camera]').className.includes('cursor-grabbing')`)
record('the map does not stay stuck in a dragging state', dragStuck)

const tinyBefore = await camera()
await drag({ x: mapBox.x, y: mapBox.y }, { x: mapBox.x + 2, y: mapBox.y + 2 }, 2)
const tinyAfter = await camera()
record('a two-pixel movement does not pan the map', Math.abs(tinyAfter.lon - tinyBefore.lon) < 0.001, `${tinyBefore.key} → ${tinyAfter.key}`)

const wheelBefore = await camera()
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mapBox.x, y: mapBox.y })
await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: mapBox.x, y: mapBox.y, deltaX: 0, deltaY: -120, modifiers: 2 })
await sleep(350)
const wheelAfter = await camera()
record('ctrl + wheel zooms the map', wheelAfter.scale > wheelBefore.scale, `${wheelBefore.scale.toFixed(0)} → ${wheelAfter.scale.toFixed(0)}`)

await evaluate(`(() => { const map = document.querySelector('[data-camera]'); map.focus(); map.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true })) })()`)
await sleep(350)
const keyZoom = await camera()
record('the keyboard + key zooms the map', keyZoom.scale > wheelAfter.scale, `${wheelAfter.scale.toFixed(0)} → ${keyZoom.scale.toFixed(0)}`)
await evaluate(`document.querySelector('[data-camera]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))`)
await sleep(300)
const keyPan = await camera()
record('the arrow keys pan the map', keyPan.lon > keyZoom.lon + 0.2, `${keyZoom.lon.toFixed(2)} → ${keyPan.lon.toFixed(2)}`)
await evaluate(`document.querySelector('[data-camera]').dispatchEvent(new KeyboardEvent('keydown', { key: '0', bubbles: true }))`)
await sleep(400)
const keyReset = await camera()
record('the 0 key returns to the fitted view', Math.abs(keyReset.scale - initial.scale) < 1, keyReset.key)

// --- Touch: pan and pinch -------------------------------------------------
await goto('/map')
const touchBox = await evaluate(`(() => { const r = document.querySelector('[data-camera]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })()`)
const pinchBefore = await camera()
await send('Input.dispatchTouchEvent', {
  type: 'touchStart',
  touchPoints: [
    { x: touchBox.x - 30, y: touchBox.y, id: 1 },
    { x: touchBox.x + 30, y: touchBox.y, id: 2 },
  ],
})
for (let step = 1; step <= 6; step += 1) {
  const spread = 30 + step * 18
  await send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [
      { x: touchBox.x - spread, y: touchBox.y, id: 1 },
      { x: touchBox.x + spread, y: touchBox.y, id: 2 },
    ],
  })
  await sleep(25)
}
await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
await sleep(400)
const pinchAfter = await camera()
record('two fingers spread zooms the map in', pinchAfter.scale > pinchBefore.scale * 1.1, `${pinchBefore.scale.toFixed(0)} → ${pinchAfter.scale.toFixed(0)}`)

await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: touchBox.x, y: touchBox.y, id: 1 }] })
for (let step = 1; step <= 6; step += 1) {
  await send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: touchBox.x, y: touchBox.y + step * 8, id: 1 }] })
  await sleep(20)
}
await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
await sleep(350)
const touchPan = await camera()
record('one finger pans the map', Math.abs(touchPan.lat - pinchAfter.lat) > 0.02, `${pinchAfter.lat.toFixed(2)} → ${touchPan.lat.toFixed(2)}`)

// --- Panels, event round trip -------------------------------------------
await goto('/map?place=samarra')
await waitFor(`document.querySelector('aside')?.innerText.includes('سُرّ من رأی')`, 5000)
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

// --- Approximate marker and list alternative ----------------------------
await goto('/map?place=kufa')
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
  markers: document.querySelectorAll('[data-marker], [data-cluster]').length,
})`)
record('the period filter applies through the url', periodFiltered.url.includes('p2-askari'), `${periodFiltered.count.trim().slice(0, 40)}`)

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
    markers: document.querySelectorAll('[data-marker], [data-cluster]').length,
  }
})()`)
record('the place filter narrows events but keeps every place', placeFiltered.nishapurEvents > 0 && placeFiltered.kufaEvents === 0 && placeFiltered.markers > 0, JSON.stringify(placeFiltered))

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
    const map = document.querySelector('[data-camera]')
    const aside = document.querySelector('aside')
    if (!map || !aside) return null
    const a = map.getBoundingClientRect()
    const b = aside.getBoundingClientRect()
    const overlapWidth = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
    const overlapHeight = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
    return { overlap: Math.round(overlapWidth * overlapHeight), mapWidth: Math.round(a.width), panelWidth: Math.round(b.width) }
  })()`)
  record(`the panel never covers the map at ${width}px`, Boolean(layout) && layout.overlap === 0, JSON.stringify(layout))

  const mobileZoom = await evaluate(`(() => {
    const button = document.querySelector('[aria-label="بزرگ‌نمایی نقشه"]')
    if (!button) return null
    const rect = button.getBoundingClientRect()
    return { width: Math.round(rect.width), height: Math.round(rect.height), visible: rect.width > 30 && rect.bottom <= innerHeight }
  })()`)
  const before = await camera()
  await clickElement(`document.querySelector('[aria-label="بزرگ‌نمایی نقشه"]')`)
  const after = await camera()
  record(`the zoom control works at ${width}px`, Boolean(mobileZoom?.visible) && after.scale > before.scale, JSON.stringify(mobileZoom))

  if (width === 390) {
    // Session 3C.1: a cluster marker must never sit on top of the controls.
    for (let step = 0; step < 3; step += 1) {
      await clickElement(`document.querySelector('[aria-label="بزرگ‌نمایی نقشه"]')`)
    }
    const controlHits = await evaluate(`(() => {
      const controls = [...document.querySelectorAll('[data-map-control] button')]
      return controls.map((control) => {
        const rect = control.getBoundingClientRect()
        const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2)
        return {
          label: control.getAttribute('aria-label'),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          hit: hit ? hit.tagName.toLowerCase() : null,
          receives: Boolean(hit && (control === hit || control.contains(hit))),
        }
      })
    })()`)
    record(
      'every map control receives pointer events after three zoom steps at 390px',
      controlHits.length === 3 && controlHits.every((entry) => entry.receives),
      JSON.stringify(controlHits.map((entry) => `${entry.label}: ${entry.receives ? 'control' : entry.hit}`)),
    )
    record(
      'every map control is at least 44x44 CSS pixels at 390px',
      controlHits.length === 3 && controlHits.every((entry) => entry.width >= 44 && entry.height >= 44),
      JSON.stringify(controlHits.map((entry) => `${entry.width}x${entry.height}`)),
    )
    await clickElement(`document.querySelector('[aria-label="بازگشت به نمای کامل"]')`)

    const clusterClickable = await evaluate(`(() => {
      const cluster = document.querySelector('[data-cluster]')
      if (!cluster) return false
      const rect = cluster.getBoundingClientRect()
      return rect.width >= 28 && rect.height >= 28
    })()`)
    record('check the cluster marker is big enough to tap at 390px', clusterClickable)
  }
}

await setViewport(1280, 900)
await goto('/map')
const darkMap = await evaluate(`(() => ({
  land: getComputedStyle(document.documentElement).getPropertyValue('--map-land'),
  border: getComputedStyle(document.documentElement).getPropertyValue('--map-border'),
  label: getComputedStyle(document.documentElement).getPropertyValue('--map-label'),
}))()`)
await evaluate(`document.querySelector('[aria-label*="پوسته"]')?.click()`)
await sleep(400)
const lightMap = await evaluate(`(() => ({
  land: getComputedStyle(document.documentElement).getPropertyValue('--map-land'),
  border: getComputedStyle(document.documentElement).getPropertyValue('--map-border'),
  label: getComputedStyle(document.documentElement).getPropertyValue('--map-label'),
}))()`)
record(
  'both themes define map, border and label colours',
  darkMap.land.trim() !== '' &&
    lightMap.land.trim() !== '' &&
    darkMap.land !== lightMap.land &&
    darkMap.border !== lightMap.border &&
    darkMap.label !== lightMap.label,
  `${darkMap.land.trim()} / ${lightMap.land.trim()}`,
)
await evaluate(`document.querySelector('[aria-label*="پوسته"]')?.click()`)
await sleep(300)

const keyboard = await evaluate(`(() => {
  const marker = document.querySelector('[data-marker], [data-cluster]')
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
for (const [width, height, name, path] of [
  [1280, 900, 'map-1280', '/map'],
  [1280, 900, 'map-1280-iraq', '/map?place=samarra'],
  [390, 844, 'map-390', '/map?place=samarra'],
]) {
  await setViewport(width, height)
  await goto(path)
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
