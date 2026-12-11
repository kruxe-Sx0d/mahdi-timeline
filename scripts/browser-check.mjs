/**
 * Headless interaction check for Session B. Talks to Chrome over the DevTools
 * protocol: real navigation, real DOM events, two viewport widths, two themes.
 * Run with the production preview on 127.0.0.1:5351 and Chrome on port 9222.
 */
import { readFileSync } from 'node:fs'

const BASE = 'http://127.0.0.1:5351'
const CDP = 'http://127.0.0.1:9222'

const GLOSSARY_TOTAL = JSON.parse(
  readFileSync(new URL('../src/data/glossary.json', import.meta.url), 'utf8'),
).length
const faDigits = (value) =>
  String(value).replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])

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
const events = []
ws.onmessage = (message) => {
  const data = JSON.parse(message.data)
  if (data.id && pending.has(data.id)) {
    const { resolve, reject } = pending.get(data.id)
    pending.delete(data.id)
    if (data.error) reject(new Error(data.error.message))
    else resolve(data.result)
  } else if (data.method) {
    events.push(data.method)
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
const waitFor = async (expression, timeout = 5000) => {
  const started = Date.now()
  while (Date.now() - started < timeout) {
    if (await evaluate(`Boolean(${expression})`)) return true
    await sleep(60)
  }
  return false
}
const goto = async (path) => {
  await send('Page.navigate', { url: `${BASE}${path}` })
  const ready = await waitFor(`document.readyState === 'complete' && document.querySelector('h1')`, 8000)
  await sleep(250)
  return ready
}
const clickText = (text) =>
  evaluate(`(() => {
    const els = [...document.querySelectorAll('a,button')]
    const el = els.find((e) => e.textContent.trim().includes(${JSON.stringify(text)}))
    if (!el) return false
    el.click()
    return true
  })()`)
const setViewport = (width, height) =>
  send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 500,
  })

await send('Page.enable')
await send('Runtime.enable')
await setViewport(1280, 900)
await goto('/glossary')

// --- Glossary search -------------------------------------------------------
const totalTerms = await evaluate(
  `document.querySelector('[aria-live="polite"] .numeric')?.textContent || ''`,
)
record(
  'glossary page loads with all terms',
  totalTerms.includes(faDigits(GLOSSARY_TOTAL)),
  `page shows ${totalTerms.trim()} (expected ${GLOSSARY_TOTAL})`,
)

const typeQuery = async (value) => {
  await evaluate(`(() => {
    const input = document.getElementById('glossary-search')
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    setter.call(input, ${JSON.stringify(value)})
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })()`)
  await sleep(250)
}
const visibleCount = () =>
  evaluate(`(() => {
    const p = document.querySelector('[aria-live="polite"]')
    return p ? p.textContent.trim() : ''
  })()`)

await typeQuery('غیبت')
const afterFull = await visibleCount()
const filteredCount = Number(
  (afterFull.match(/([۰-۹]+)/g) ?? []).map((digits) =>
    digits.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))),
  )[0] ?? 'NaN',
)
record(
  'glossary full-term search filters',
  filteredCount > 0 && filteredCount < GLOSSARY_TOTAL,
  afterFull,
)

await typeQuery('غیب')
const afterPartial = await visibleCount()
record('glossary partial-term search filters', afterPartial === afterFull, `"غیب" → ${afterPartial}`)

const cardsAfterSearch = await evaluate(`document.querySelectorAll('article[id^="term-"]').length`)
record('glossary results render term cards', cardsAfterSearch > 0, `${cardsAfterSearch} cards`)

await evaluate(`document.querySelector('[aria-label="پاک کردن جست‌وجو"]')?.click()`)
await sleep(200)
const clearedTerms = await evaluate(`document.querySelectorAll('article[id^="term-"]').length`)
record(
  'glossary clear button restores full list',
  clearedTerms === GLOSSARY_TOTAL,
  `${clearedTerms} cards`,
)

const relatedClicked = await evaluate(`(() => {
  const link = document.querySelector('article[id^="term-"] a[href^="/glossary#term-"]')
  if (!link) return null
  link.click()
  return link.getAttribute('href')
})()`)
await sleep(400)
const hashOk = await evaluate(`Boolean(document.querySelector(location.hash))`)
record('glossary related-concept link resolves', Boolean(relatedClicked) && hashOk, `${relatedClicked}`)
await evaluate('history.back()')
await sleep(400)
record('glossary back navigation works', await evaluate(`location.pathname === '/glossary'`))

// --- Glossary → course lesson cross-links ---------------------------------
await typeQuery('شیخیه')
const shaykhiCard = await evaluate(`(() => {
  const card = document.querySelector('article[id="term-shaykhiyya"]')
  if (!card) return null
  const link = card.querySelector('a[href^="/learn/"]')
  return link ? link.getAttribute('href') : ''
})()`)
record(
  'new glossary entry renders with a course link',
  typeof shaykhiCard === 'string' && shaykhiCard.startsWith('/learn/mahdism-iran/'),
  String(shaykhiCard),
)

const lessonHref = await evaluate(`(() => {
  const card = document.querySelector('article[id="term-shaykhiyya"]')
  const link = card?.querySelector('a[href^="/learn/mahdism-iran/"]')
  if (!link) return null
  link.click()
  return link.getAttribute('href')
})()`)
await sleep(600)
const lessonLanding = await evaluate(
  `({ path: location.pathname, title: document.querySelector('h1')?.textContent.trim() ?? '' })`,
)
record(
  'glossary → lesson link opens the lesson',
  Boolean(lessonHref) && lessonLanding.path === lessonHref && lessonLanding.title.length > 0,
  `${lessonLanding.path} — ${lessonLanding.title.slice(0, 40)}`,
)

const chipTarget = await evaluate(`(() => {
  const chip = [...document.querySelectorAll('a[href^="/glossary#term-"]')].find(
    (link) => link.getAttribute('href') === '/glossary#term-shaykhiyya',
  )
  if (!chip) return null
  chip.click()
  return chip.getAttribute('href')
})()`)
await sleep(700)
const chipResolved = await evaluate(`(() => {
  const target = document.getElementById('term-shaykhiyya')
  return Boolean(target) && location.pathname === '/glossary'
})()`)
record('lesson → new glossary term link resolves', Boolean(chipTarget) && chipResolved, String(chipTarget))

await evaluate(`document.querySelector('[aria-label="پاک کردن جست‌وجو"]')?.click()`)
await sleep(200)
await goto('/glossary')
record(
  'glossary total stays complete after cross-link checks',
  (await evaluate(`document.querySelectorAll('article[id^="term-"]').length`)) === GLOSSARY_TOTAL,
)

// --- Seven steps -----------------------------------------------------------
const stepChecks = []
await goto('/learn/steps/world-after-prophet')
let currentTitle = await evaluate('document.querySelector("h1")?.textContent.trim() ?? ""')
stepChecks.push(currentTitle)
record('step 1 opens', currentTitle.includes('جهان پس از پیامبر'), currentTitle)
record(
  'step 1 shows objectives, chronology and sources',
  await evaluate(`(() => {
    const h2 = [...document.querySelectorAll('h2')].map((e) => e.textContent)
    return h2.some((t) => t.includes('چه یاد می‌گیرید'))
      && h2.some((t) => t.includes('گاه‌شمار'))
      && h2.some((t) => t.includes('منابع'))
      && h2.some((t) => t.includes('به یاد بماند'))
  })()`),
)

for (let i = 2; i <= 7; i += 1) {
  const clicked = await clickText('گام بعدی')
  await sleep(500)
  const moved = await waitFor(`document.querySelector('h1')?.textContent.trim() !== ${JSON.stringify(currentTitle)}`)
  currentTitle = await evaluate('document.querySelector("h1")?.textContent.trim() ?? ""')
  stepChecks.push(currentTitle)
  record(`next navigation opens step ${i}`, clicked && moved, currentTitle.slice(0, 46))
}
record('all seven steps visited', new Set(stepChecks).size === 7 && stepChecks.length === 7, stepChecks.length + ' lessons')

const glossaryChip = await evaluate(`(() => {
  const link = [...document.querySelectorAll('a[href^="/glossary#term-"]')][0]
  if (!link) return null
  link.click()
  return link.getAttribute('href')
})()`)
await sleep(500)
const glossaryTermVisible = await evaluate(`Boolean(document.querySelector(location.hash))`)
record('step → glossary cross-link resolves', Boolean(glossaryChip) && glossaryTermVisible, `${glossaryChip}`)
await evaluate('history.back()')
await sleep(400)
record('step page back navigation works', await evaluate(`location.pathname.startsWith('/learn/steps/')`))

const articleLink = await evaluate(`(() => {
  const a = [...document.querySelectorAll('a[href^="/learn/"]')].find((el) => !el.getAttribute('href').includes('/steps/'))
  if (!a) return null
  a.click()
  return a.getAttribute('href')
})()`)
await sleep(500)
record('step → article link resolves', Boolean(articleLink) && (await evaluate(`location.pathname.startsWith('/learn/')`)), `${articleLink}`)
record('linked article renders body text', await evaluate(`document.querySelectorAll('.article-prose p').length > 3`))

await goto('/learn')
record('learn hub lists seven steps', (await evaluate(`document.querySelectorAll('a[href^="/learn/steps/"]').length`)) >= 7)
record('learn hub links foundations article', await evaluate(`Boolean(document.querySelector('a[href="/learn/islam-to-twelver-shia"]'))`))

// --- Facts -----------------------------------------------------------------
await goto('/facts')
const factCards = await evaluate(`document.querySelectorAll('article').length`)
record('facts page renders 30 facts', factCards >= 30, `${factCards} cards`)
const factLink = await evaluate(`(() => {
  const a = document.querySelector('a[href^="/learn/"]')
  if (!a) return null
  a.click()
  return a.getAttribute('href')
})()`)
await sleep(500)
record('fact → article link resolves', Boolean(factLink) && (await evaluate(`location.pathname.startsWith('/learn/')`)), `${factLink}`)

// --- Responsive + themes ---------------------------------------------------
const screens = ['/', '/learn', '/glossary', '/facts', '/learn/steps/askari-succession', '/about', '/sources']
for (const [width, height] of [
  [1280, 900],
  [390, 844],
]) {
  await setViewport(width, height)
  for (const path of screens) {
    await goto(path)
    const overflow = await evaluate(
      `document.documentElement.scrollWidth - document.documentElement.clientWidth`,
    )
    record(`no horizontal overflow at ${width}px on ${path}`, overflow <= 1, `${overflow}px`)
  }
  await goto('/learn/steps/askari-succession')
  const readable = await evaluate(`(() => {
    const p = document.querySelector('.article-prose p')
    return p ? parseFloat(getComputedStyle(p).fontSize) : 0
  })()`)
  record(`lesson body text readable at ${width}px`, readable >= 15, `${readable}px`)
}

await setViewport(390, 844)
await goto('/glossary')
const dark = await evaluate(`document.documentElement.dataset.theme`)
record('theme starts dark', dark === 'dark', dark)
await evaluate(`document.querySelector('[aria-label*="پوسته"]')?.click()`)
await sleep(300)
const light = await evaluate(`document.documentElement.dataset.theme`)
const stored = await evaluate(`localStorage.getItem('mahdi-theme')`)
record('theme toggle switches to light and persists', light === 'light' && stored === 'light', `${light}/${stored}`)
await goto('/learn/steps/major-occultation')
record('step page readable in light theme', await evaluate(`document.querySelectorAll('.article-prose p').length >= 4`))
await evaluate(`document.querySelector('[aria-label*="پوسته"]')?.click()`)
await sleep(300)
record('theme toggle switches back to dark', (await evaluate(`document.documentElement.dataset.theme`)) === 'dark')

// --- Public verification labels -------------------------------------------
const bodyText = await evaluate(`document.body.innerText`)
const leaked = ['نیازمند بازبینی', 'تأیید نشده', 'needs_verification', 'verificationStatus'].filter((token) =>
  bodyText.includes(token),
)
record('no verification-status wording on public pages', leaked.length === 0, leaked.join(', '))

// --- Screenshots for a visual spot-check ----------------------------------
for (const [path, name] of [
  ['/glossary', 'glossary-dark-390'],
  ['/learn/steps/askari-succession', 'step-light-390'],
]) {
  await goto(path)
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  const fs = await import('node:fs')
  fs.writeFileSync(`/tmp/${name}.png`, Buffer.from(shot.data, 'base64'))
}

const failed = results.filter((entry) => !entry.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
if (failed.length > 0) process.exitCode = 1
ws.close()
