/**
 * Focused check for «افق مهدوی» (Layer 1). Drives the production preview in
 * headless Chrome over CDP at 1280 and 390 px, in both themes.
 */
import fs from 'node:fs'

const BASE = 'http://127.0.0.1:5351'
const CDP = 'http://127.0.0.1:9222'
const IDS = [
  'what-is-civilization',
  'justice-and-the-desired-society',
  'reform-revolution-social-change',
  'peoples-role-in-history',
  'how-domination-and-colonialism-work',
  'enemy-awareness-vs-enemy-making',
  'waiting-and-social-responsibility',
  'from-belief-to-action',
]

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
const exceptions = []
ws.onmessage = (message) => {
  const data = JSON.parse(message.data)
  if (data.id && pending.has(data.id)) {
    const { resolve, reject } = pending.get(data.id)
    pending.delete(data.id)
    if (data.error) reject(new Error(data.error.message))
    else resolve(data.result)
    return
  }
  if (data.method === 'Runtime.exceptionThrown') {
    exceptions.push(data.params.exceptionDetails?.exception?.description ?? 'exception')
  }
  if (data.method === 'Log.entryAdded' && data.params.entry.level === 'error') {
    exceptions.push(data.params.entry.text)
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
  const ok = await waitFor(`document.readyState === 'complete' && document.querySelector('h1')`, 9000)
  await sleep(220)
  return ok
}
const setViewport = (width, height) =>
  send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 })
const toggleTheme = async () => {
  await evaluate(`document.querySelector('[aria-label*="پوسته"]')?.click()`)
  await sleep(250)
}
const overflow = () =>
  evaluate(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)

await send('Page.enable')
await send('Runtime.enable')
await send('Log.enable')
await setViewport(1280, 900)

// Landing page
await goto('/horizon')
const landingTitle = await evaluate(`document.querySelector('h1')?.textContent.trim() ?? ''`)
const axisCount = await evaluate(
  `document.querySelectorAll('section[aria-labelledby^="horizon-axis-"]').length`,
)
const cardCount = await evaluate(`document.querySelectorAll('a[href^="/horizon/"]').length`)
const objectionCount = await evaluate(`document.querySelectorAll('main article').length`)
record('landing: title renders', landingTitle.includes('افق مهدوی'), landingTitle)
record(
  'landing: analytical label is visible',
  (await evaluate(`document.querySelector('main header')?.innerText ?? ''`)).includes('بخش تحلیلی و دیدگاهی'),
)
record(
  'landing: subtitle and thesis render',
  (await evaluate(`document.body.innerText`)).includes('تمدن، عدالت و مسئولیت اجتماعی') &&
    (await evaluate(`document.body.innerText`)).includes('دعوت به چشم‌داشتِ صرف نیست'),
)
record('landing: four visually distinct axes', axisCount === 4, `${axisCount} axes`)
record('landing: eight article cards', cardCount >= 8, `${cardCount} cards`)
record('landing: three or four objections', objectionCount >= 3, `${objectionCount} cards`)
record('landing: no overflow at 1280px', (await overflow()) <= 1, `${await overflow()}px`)
record('landing: navbar links the section', await evaluate(`Boolean(document.querySelector('header a[href="/horizon"]'))`))
record('landing: footer links the section', await evaluate(`Boolean(document.querySelector('footer a[href="/horizon"]'))`))

for (const id of IDS) {
  await goto(`/horizon/${id}`)
  const h1 = await evaluate(`document.querySelector('h1')?.textContent.trim() ?? ''`)
  const sections = await evaluate(`document.querySelectorAll('.article-prose section').length`)
  const keyIdea = await evaluate(`document.body.innerText.includes('ایدهٔ کلیدی')`)
  const reflection = await evaluate(`document.body.innerText.includes('بیندیشید')`)
  const refs = await evaluate(`document.querySelectorAll('section ol li p.font-bold').length`)
  const label = await evaluate(`document.querySelector('main header')?.innerText ?? ''`)
  const time = await evaluate(
    `[...document.querySelectorAll('main header .numeric')].map((el) => el.textContent).join(' ')`,
  )
  const latin = await evaluate(
    `(() => {
      const text = document.querySelector('.article-prose')?.innerText ?? ''
      return (text.match(/[A-Za-z]{3,}/g) || []).join(',')
    })()`,
  )
  const internal = await evaluate(`document.body.innerText`)
  record(`${id}: h1 renders`, h1.length > 5, h1.slice(0, 40))
  record(`${id}: 2–3 body sections`, sections >= 2 && sections <= 3, `${sections} sections`)
  record(`${id}: key idea and reflection boxes render`, keyIdea && reflection)
  record(`${id}: 2–4 references render`, refs >= 2 && refs <= 4, `${refs} references`)
  record(`${id}: analytical label and reading time show`, label.includes('بخش تحلیلی و دیدگاهی') && time.length > 0, time.trim())
  record(`${id}: no stray Latin words in body`, latin === '', latin)
  record(
    `${id}: no internal confidence wording`,
    !['high', 'medium', 'low', 'confidence', 'نیازمند بازبینی', 'تأیید نشده'].some((token) => internal.includes(token)),
  )
  record(`${id}: no overflow at 1280px`, (await overflow()) <= 1, `${await overflow()}px`)

  const tocHash = await evaluate(`(() => {
    const link = document.querySelector('aside nav a[href^="#horizon-section-"]')
    if (!link) return null
    link.click()
    return link.getAttribute('href')
  })()`)
  await sleep(350)
  const hashState = await evaluate(
    `[location.hash, window.scrollY > 50, Boolean(document.querySelector(location.hash))].join(',')`,
  )
  record(
    `${id}: table-of-contents anchor works`,
    Boolean(tocHash) && hashState === `${tocHash},true,true`,
    `${tocHash} → ${hashState}`,
  )
}

// Previous/next navigation
await goto('/horizon/what-is-civilization')
const nextHref = await evaluate(
  `document.querySelector('a[href="/horizon/justice-and-the-desired-society"]')?.getAttribute('href') ?? ''`,
)
await evaluate(`document.querySelector('a[href="/horizon/justice-and-the-desired-society"]')?.click()`)
await sleep(600)
record(
  'article navigation moves to the next article',
  (await evaluate(`location.pathname`)) === nextHref && nextHref.length > 0,
  nextHref,
)

// Genuine cross-links resolve
await goto('/horizon/justice-and-the-desired-society')
const crossLink = await evaluate(`(() => {
  const link = document.querySelector('a[href^="/learn/"]')
  if (!link) return null
  link.click()
  return link.getAttribute('href')
})()`)
await sleep(650)
record(
  'cross-link to a historical lesson resolves',
  Boolean(crossLink) && (await evaluate(`location.pathname`)) === crossLink,
  `${crossLink}`,
)

// Unknown slug falls back to 404
await goto('/horizon/does-not-exist')
record(
  'unknown horizon slug shows the 404 page',
  (await evaluate(`document.querySelector('h1')?.textContent ?? ''`)).includes('این صفحه در آرشیو نیست'),
)

// Existing sections still work
await goto('/timeline')
record(
  'timeline still renders events',
  (await evaluate(`document.querySelectorAll('article').length`)) > 0,
)
await goto('/learn/iran-shia')
record('lessons landing still renders', (await evaluate(`document.querySelector('h1')?.textContent ?? ''`)).includes('تاریخ تشیع در ایران'))
await goto('/map')
record(
  'map still renders its controls',
  (await evaluate(`document.querySelectorAll('button, a').length`)) > 0 &&
    (await evaluate(`document.querySelector('h1')?.textContent ?? ''`)).length > 0,
)

// Navbar fits on the desktop breakpoints with the ninth link
for (const width of [768, 1024, 1280]) {
  await setViewport(width, 900)
  await goto('/horizon')
  const nav = await evaluate(`(() => {
    const n = document.querySelector('nav[aria-label="ناوبری اصلی"]')
    const r = n.getBoundingClientRect()
    return {
      visible: getComputedStyle(n).display !== 'none',
      left: Math.round(r.left),
      right: Math.round(r.right),
      clipped: n.scrollWidth - n.clientWidth,
      doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }
  })()`)
  record(
    `navbar fits at ${width}px`,
    nav.visible && nav.left >= 0 && nav.right <= width && nav.clipped <= 1 && nav.doc <= 1,
    JSON.stringify(nav),
  )
}

// Narrow viewport, light theme
await setViewport(390, 844)
await toggleTheme()
record('light theme active', (await evaluate(`document.documentElement.dataset.theme`)) === 'light')
for (const path of ['/horizon', '/horizon/what-is-civilization', '/horizon/from-belief-to-action']) {
  await goto(path)
  record(`${path}: no overflow at 390px`, (await overflow()) <= 1, `${await overflow()}px`)
  const sizes = await evaluate(`(() => {
    const h1 = document.querySelector('h1')
    const prose = document.querySelector('.article-prose p')
    const paragraphs = [...document.querySelectorAll('main p')].map((p) => parseFloat(getComputedStyle(p).fontSize))
    const body = prose ? parseFloat(getComputedStyle(prose).fontSize) : Math.max(...paragraphs)
    return [parseFloat(getComputedStyle(h1).fontSize), body].join(',')
  })()`)
  const [h1Size, pSize] = sizes.split(',').map(Number)
  record(`${path}: readable mobile type`, pSize >= 15 && h1Size >= 24, `h1 ${h1Size}px, p ${pSize}px`)
  const dir = await evaluate(`getComputedStyle(document.documentElement).direction`)
  record(`${path}: RTL direction`, dir === 'rtl', dir)
}

for (const [path, name] of [
  ['/horizon', 'horizon-landing-390-light'],
  ['/horizon/from-belief-to-action', 'horizon-article-390-light'],
]) {
  await goto(path)
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(`/tmp/${name}.png`, Buffer.from(shot.data, 'base64'))
}
await toggleTheme()
record('theme returns to dark', (await evaluate(`document.documentElement.dataset.theme`)) === 'dark')

await setViewport(1280, 900)
for (const [path, name] of [
  ['/horizon', 'horizon-landing-1280-dark'],
  ['/horizon/justice-and-the-desired-society', 'horizon-article-1280-dark'],
]) {
  await goto(path)
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(`/tmp/${name}.png`, Buffer.from(shot.data, 'base64'))
}
await toggleTheme()
for (const [path, name] of [
  ['/horizon', 'horizon-landing-1280-light'],
  ['/horizon/reform-revolution-social-change', 'horizon-article-1280-light'],
]) {
  await goto(path)
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(`/tmp/${name}.png`, Buffer.from(shot.data, 'base64'))
}
await toggleTheme()

record('no browser console errors', exceptions.length === 0, exceptions.join(' | '))

const failed = results.filter((entry) => !entry.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
if (failed.length > 0) process.exitCode = 1
ws.close()
