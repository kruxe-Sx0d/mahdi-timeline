/**
 * Browser check for the unified timeline (Session 3A).
 * Talks to Chrome over the DevTools protocol against the production preview.
 * Run with `npx vite preview --host 127.0.0.1 --port 5351` and Chrome on 9222.
 */
import { readFileSync } from 'node:fs'

const BASE = 'http://127.0.0.1:5351'
const CDP = 'http://127.0.0.1:9222'

const events = JSON.parse(readFileSync(new URL('../src/data/events.json', import.meta.url), 'utf8'))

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
ws.onmessage = (message) => {
  const data = JSON.parse(message.data)
  if (data.id && pending.has(data.id)) {
    const { resolve, reject } = pending.get(data.id)
    pending.delete(data.id)
    if (data.error) reject(new Error(data.error.message))
    else resolve(data.result)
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
const waitFor = async (expression, timeout = 6000) => {
  const started = Date.now()
  while (Date.now() - started < timeout) {
    if (await evaluate(`Boolean(${expression})`)) return true
    await sleep(60)
  }
  return false
}
const goto = async (path) => {
  await send('Page.navigate', { url: `${BASE}${path}` })
  const ready = await waitFor(`document.readyState === 'complete' && document.querySelector('h1')`, 9000)
  await sleep(200)
  return ready
}
const setViewport = (width, height) =>
  send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 })

await send('Page.enable')
await send('Runtime.enable')
await setViewport(1280, 900)

// --- Overview and period navigation ---------------------------------------
await goto('/timeline')
record('timeline page loads', (await evaluate(`document.querySelector('h1')?.textContent.trim()`))?.includes('رویدادها'))
const overview = await evaluate(`(() => {
  const section = document.querySelector('[aria-labelledby="overview-heading"]')
  if (!section) return null
  return {
    texts: section.innerText,
    periodLinks: section.querySelectorAll('a[href^="/timeline?period="]').length,
    courseLinks: section.querySelectorAll('a[href^="/timeline?course="]').length,
  }
})()`)
record('overview explains the timeline and lists four periods', Boolean(overview) && overview.periodLinks === 4, `${overview?.periodLinks} period links`)
record('overview links to the two courses', Boolean(overview) && overview.courseLinks === 2, `${overview?.courseLinks} course links`)
record('overview states how to read the timeline', Boolean(overview) && overview.texts.includes('چگونه این گاه‌شمار را بخوانیم'))

const totalCards = await evaluate(`document.querySelectorAll('a[href^="/timeline/"]').length`)
record('all events render on the timeline', totalCards === events.length, `${totalCards}/${events.length}`)

await evaluate(`document.querySelector('[aria-labelledby="overview-heading"] a[href^="/timeline?period="]')?.click()`)
await sleep(500)
const filtered = await evaluate(`({
  url: location.search,
  cards: document.querySelectorAll('a[href^="/timeline/"]').length,
})`)
record('period card filters the timeline through the url', filtered.url.includes('period=') && filtered.cards > 0 && filtered.cards < events.length, `${filtered.url} → ${filtered.cards} events`)

// --- Filters synchronise with the URL -------------------------------------
await goto('/timeline?course=iran-shia')
const courseFiltered = await evaluate(`({
  cards: document.querySelectorAll('a[href^="/timeline/"]').length,
  selected: document.getElementById('filter-course')?.value,
})`)
record('course filter from the url applies', courseFiltered.cards === 19 - 10 && courseFiltered.selected === 'iran-shia', `${courseFiltered.cards} events, select=${courseFiltered.selected}`)

await goto('/timeline')
await evaluate(`(() => {
  const select = document.getElementById('filter-period')
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set
  setter.call(select, 'p2-askari')
  select.dispatchEvent(new Event('change', { bubbles: true }))
})()`)
await sleep(400)
record('changing a filter writes the url', (await evaluate('location.search')).includes('period=p2-askari'))

// --- Every existing event route still works -------------------------------
const broken = []
for (const event of events) {
  await send('Page.navigate', { url: `${BASE}/timeline/${event.id}` })
  await waitFor(`document.querySelector('h1')`, 7000)
  const title = await evaluate(`document.querySelector('h1')?.textContent.trim() ?? ''`)
  if (!title || title.includes('پیدا نشد')) broken.push(event.id)
}
record(`all ${events.length} event routes render`, broken.length === 0, broken.join(', ') || 'none broken')

// --- Event → lesson, and the reverse --------------------------------------
await goto('/timeline/buyid-baghdad')
const eventLesson = await evaluate(`(() => {
  const headings = [...document.querySelectorAll('h2')].map((h) => h.textContent)
  const link = document.querySelector('a[href="/learn/iran-shia/buyid-period"]')
  return {
    heading: headings.some((text) => text.includes('این رویداد را بیشتر بشناسید')),
    href: link ? link.getAttribute('href') : null,
    text: link ? link.textContent : '',
  }
})()`)
record('event page shows the "learn more" section', eventLesson.heading)
record('event page links to the explaining lesson', eventLesson.href === '/learn/iran-shia/buyid-period', `${eventLesson.href}`)
record('lesson title comes from the course data', eventLesson.text.includes('دوره آل بویه'), eventLesson.text.trim().slice(0, 50))

await evaluate(`document.querySelector('a[href="/learn/iran-shia/buyid-period"]')?.click()`)
await sleep(700)
record('event → lesson link opens the lesson', (await evaluate('location.pathname')) === '/learn/iran-shia/buyid-period')
const reverse = await evaluate(`(() => {
  const heading = [...document.querySelectorAll('h2')].find((h) => h.textContent.includes('رویدادهای مرتبط در گاه‌شمار'))
  if (!heading) return null
  const section = heading.closest('section')
  return [...section.querySelectorAll('a[href^="/timeline/"]')].map((a) => a.getAttribute('href'))
})()`)
record('lesson page lists its related events', Boolean(reverse) && reverse.length === 5, `${reverse?.length} links`)
record('lesson page includes the Buyid event', Boolean(reverse?.includes('/timeline/buyid-baghdad')))

// --- People, places, articles and glossary --------------------------------
await goto('/timeline/mufid-death')
const connections = await evaluate(`(() => {
  const headings = [...document.querySelectorAll('h2')].map((h) => h.textContent)
  return {
    people: headings.some((t) => t.includes('افراد مرتبط')),
    places: headings.some((t) => t.includes('مکان‌های مرتبط')),
    articles: headings.some((t) => t.includes('برای مطالعه بیشتر')),
    sources: headings.some((t) => t.includes('منابع')),
    personLinks: document.querySelectorAll('a[href^="/people/"]').length,
  }
})()`)
record('event page keeps people, places, articles and sources', connections.people && connections.places && connections.sources, JSON.stringify(connections))

// --- Images ---------------------------------------------------------------
await goto('/timeline')
const images = await evaluate(`(() => {
  const list = [...document.querySelectorAll('img')]
  return {
    lazy: list.every((img) => img.getAttribute('loading') === 'lazy'),
    broken: list.filter((img) => img.complete && img.naturalWidth === 0).map((img) => img.currentSrc),
    count: list.length,
  }
})()`)
record('timeline images load lazily and none are broken', images.lazy && images.broken.length === 0, `${images.count} images`)

await goto('/timeline/qarmatian-mecca')
const newImage = await evaluate(`(() => {
  const img = document.querySelector('figure img')
  if (!img) return null
  return { src: img.getAttribute('src'), lazy: img.getAttribute('loading'), width: img.naturalWidth, alt: img.getAttribute('alt') }
})()`)
record('new public-domain image is served locally', Boolean(newImage) && newImage.src.startsWith('/images/') && newImage.width > 0, `${newImage?.src} (${newImage?.width}px)`)

// --- Responsive, themes, keyboard -----------------------------------------
for (const [width, height] of [
  [1280, 900],
  [390, 844],
]) {
  await setViewport(width, height)
  for (const path of ['/timeline', '/timeline/buyid-baghdad', '/learn/iran-shia/buyid-period']) {
    await goto(path)
    const overflow = await evaluate(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)
    record(`no horizontal overflow at ${width}px on ${path}`, overflow <= 1, `${overflow}px`)
  }
  await goto('/timeline')
  const font = await evaluate(`(() => {
    const lead = document.querySelector('header p.text-base') ?? document.querySelector('article p')
    return lead ? parseFloat(getComputedStyle(lead).fontSize) : 0
  })()`)
  record(`timeline lead text readable at ${width}px`, font >= 15, `${font}px`)
}

await setViewport(1280, 900)
await goto('/timeline')
const darkColors = await evaluate(`(() => {
  const body = getComputedStyle(document.body)
  return { theme: document.documentElement.dataset.theme, color: body.color }
})()`)
await evaluate(`document.querySelector('[aria-label*="پوسته"]')?.click()`)
await sleep(300)
const lightColors = await evaluate(`(() => {
  const body = getComputedStyle(document.body)
  return { theme: document.documentElement.dataset.theme, color: body.color }
})()`)
record('both themes render with distinct text colours', darkColors.color !== lightColors.color, `${darkColors.theme}/${lightColors.theme}`)
await evaluate(`document.querySelector('[aria-label*="پوسته"]')?.click()`)
await sleep(300)

const focus = await evaluate(`(() => {
  const select = document.getElementById('filter-period')
  if (!select) return false
  select.focus()
  return document.activeElement === select
})()`)
record('filters can take keyboard focus', focus)
const labels = await evaluate(`(() => {
  const iconOnly = [...document.querySelectorAll('button')].filter((b) => !b.textContent.trim())
  return iconOnly.every((b) => b.getAttribute('aria-label'))
})()`)
record('every icon-only button has an accessible label', labels)

// --- No internal wording in public pages ----------------------------------
const leaked = await evaluate(`(() => {
  const tokens = ['نیازمند بازبینی', 'تأیید نشده', 'needs_verification', 'verificationStatus']
  const text = document.body.innerText
  return tokens.filter((token) => text.includes(token))
})()`)
record('no internal verification wording on the timeline', leaked.length === 0, leaked.join(', '))

// --- Screenshots for the visual spot-check --------------------------------
const fs = await import('node:fs')
for (const [width, height, name] of [
  [1280, 900, 'timeline-1280'],
  [390, 844, 'timeline-390'],
]) {
  await setViewport(width, height)
  await goto('/timeline')
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
  fs.writeFileSync(`/tmp/${name}.png`, Buffer.from(shot.data, 'base64'))
}
await setViewport(1280, 900)
await goto('/timeline/buyid-baghdad')
const detailShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
fs.writeFileSync('/tmp/event-detail-1280.png', Buffer.from(detailShot.data, 'base64'))

const failed = results.filter((entry) => !entry.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
if (failed.length > 0) process.exitCode = 1
ws.close()
