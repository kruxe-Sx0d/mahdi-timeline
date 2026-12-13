/**
 * Focused check for «تاریخ تشیع در ایران» (Session C1). Drives the production
 * preview in headless Chrome over CDP at 1280 and 390 px, in both themes.
 */
const BASE = 'http://127.0.0.1:5351'
const CDP = 'http://127.0.0.1:9222'
const IDS = [
  'iran-before-islam',
  'early-shia-communities',
  'tabaristan-daylam',
  'buyid-period',
  'seljuq-mongol',
  'safavid-establishment',
  'afsharid-zand',
  'qajar-constitutional',
  'pahlavi-revolution',
  'post-revolution-landscape',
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
ws.onmessage = (message) => {
  const data = JSON.parse(message.data)
  if (!data.id || !pending.has(data.id)) return
  const { resolve, reject } = pending.get(data.id)
  pending.delete(data.id)
  if (data.error) reject(new Error(data.error.message))
  else resolve(data.result)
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
await setViewport(1280, 900)

// Landing page
await goto('/learn/iran-shia')
const landingTitle = await evaluate(`document.querySelector('h1')?.textContent.trim() ?? ''`)
const lessonLinks = await evaluate(
  `document.querySelectorAll('a[href^="/learn/iran-shia/"]').length`,
)
record('landing: title renders', landingTitle.includes('تاریخ تشیع در ایران'), landingTitle)
record('landing: ten lesson links', lessonLinks >= IDS.length, `${lessonLinks} links`)
record('landing: scope note present', (await evaluate(`document.body.innerText`)).includes('مرزهای امروزی ایران'))
record('landing: no overflow at 1280px', (await overflow()) <= 1, `${await overflow()}px`)

// Learn hub and footer point to the new section
await goto('/learn')
record(
  'learn hub links to the section',
  await evaluate(`Boolean(document.querySelector('a[href="/learn/iran-shia"]'))`),
)
record(
  'footer links to the section',
  await evaluate(`Boolean(document.querySelector('footer a[href="/learn/iran-shia"]'))`),
)

for (const id of IDS) {
  await goto(`/learn/iran-shia/${id}`)
  const h1 = await evaluate(`document.querySelector('h1')?.textContent.trim() ?? ''`)
  const sections = await evaluate(`document.querySelectorAll('.article-prose section').length`)
  const objectives = await evaluate(`document.querySelectorAll('section ul li svg.lucide-circle-check').length`)
  const chronology = await evaluate(`document.querySelectorAll('ol li span.bg-accent').length`)
  const sources = await evaluate(`document.querySelectorAll('article[id^="source-"]').length`)
  const external = await evaluate(
    `document.querySelectorAll('article[id^="source-"] a[href^="http"]').length`,
  )
  const terms = await evaluate(`document.querySelectorAll('a[href^="/glossary#term-"]').length`)
  const latin = await evaluate(
    `(() => {
      const prose = document.querySelector('.article-prose')
      if (!prose) return ''
      // Photo credits are Latin by design; the prose itself must stay Persian.
      const copy = prose.cloneNode(true)
      copy.querySelectorAll('figcaption').forEach((node) => node.remove())
      return (copy.innerText.match(/[A-Za-z]{3,}/g) || []).join(',')
    })()`,
  )
  record(`${id}: h1 renders`, h1.length > 5, h1.slice(0, 40))
  record(`${id}: 4+ explanatory sections`, sections >= 4, `${sections} sections`)
  record(`${id}: objectives present`, objectives >= 2, `${objectives} objectives`)
  record(`${id}: chronology present`, chronology >= 3, `${chronology} entries`)
  record(`${id}: sources visible with links`, sources > 0 && external > 0, `${sources} sources, ${external} links`)
  record(`${id}: glossary chips resolve target`, terms > 0, `${terms} chips`)
  record(`${id}: no stray Latin words`, latin === '', latin)

  const tocHash = await evaluate(`(() => {
    const link = document.querySelector('aside nav a[href^="#lesson-section-"]')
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

  const chip = await evaluate(`(() => {
    const link = document.querySelector('a[href^="/glossary#term-"]')
    if (!link) return null
    link.click()
    return link.getAttribute('href')
  })()`)
  await sleep(550)
  const termOk = await evaluate(`Boolean(document.querySelector(location.hash))`)
  record(`${id}: glossary chip opens term`, Boolean(chip) && termOk, `${chip}`)

  await goto(`/learn/iran-shia/${id}`)
  const related = await evaluate(`(() => {
    const link = [...document.querySelectorAll('a[href^="/learn/"]')].find((a) => {
      const href = a.getAttribute('href')
      return !href.startsWith('/learn/iran-shia') && href !== '/learn'
    })
    if (!link) return null
    link.click()
    return link.getAttribute('href')
  })()`)
  await sleep(600)
  const moved = await evaluate(`location.pathname`)
  record(`${id}: related article resolves`, Boolean(related) && moved === related, `${related} → ${moved}`)

  const bodyText = await evaluate(`document.body.innerText`)
  record(
    `${id}: no verification wording`,
    !['نیازمند بازبینی', 'تأیید نشده', 'needs_verification', 'verificationStatus'].some((token) =>
      bodyText.includes(token),
    ),
  )
}

// Previous/next navigation
await goto('/learn/iran-shia/safavid-establishment')
const nextHref = await evaluate(
  `document.querySelector('a[href="/learn/iran-shia/qajar-constitutional"]')?.getAttribute('href') ?? ''`,
)
await evaluate(`document.querySelector('a[href="/learn/iran-shia/qajar-constitutional"]')?.click()`)
await sleep(600)
record(
  'lesson navigation moves to the next lesson',
  (await evaluate(`location.pathname`)) === nextHref && nextHref.length > 0,
  nextHref,
)

// Narrow viewport, light theme
await setViewport(390, 844)
await toggleTheme()
record('light theme active', (await evaluate(`document.documentElement.dataset.theme`)) === 'light')
for (const path of ['/learn/iran-shia', '/learn/iran-shia/iran-before-islam', '/learn/iran-shia/pahlavi-revolution']) {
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
}

const fs = await import('node:fs')
for (const [path, name] of [
  ['/learn/iran-shia', 'iran-shia-landing-390-light'],
  ['/learn/iran-shia/safavid-establishment', 'iran-shia-safavid-390-light'],
]) {
  await goto(path)
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(`/tmp/${name}.png`, Buffer.from(shot.data, 'base64'))
}
await toggleTheme()
record('theme returns to dark', (await evaluate(`document.documentElement.dataset.theme`)) === 'dark')

const failed = results.filter((entry) => !entry.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
if (failed.length > 0) process.exitCode = 1
ws.close()
