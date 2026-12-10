/**
 * Focused check for the five rewritten articles. Drives the production preview
 * in headless Chrome over CDP at 1280 and 390 px, in both themes.
 */
const BASE = 'http://127.0.0.1:5351'
const CDP = 'http://127.0.0.1:9222'
const IDS = [
  'occultation-theology',
  'safara-historiography',
  'imamat-in-imamiyya',
  'why-ghayba-doctrine',
  'succession-crisis-article',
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

await send('Page.enable')
await send('Runtime.enable')
await setViewport(1280, 900)
await goto('/learn')
const startTheme = await evaluate(`document.documentElement.dataset.theme`)
record('starting theme is dark', startTheme === 'dark', startTheme)

for (const id of IDS) {
  await goto(`/learn/${id}`)
  const h1 = await evaluate(`document.querySelector('h1')?.textContent.trim() ?? ''`)
  const sections = await evaluate(`document.querySelectorAll('.article-prose section').length`)
  const headings = await evaluate(
    `[...document.querySelectorAll('.article-prose h2')].map((h) => h.textContent.trim()).join('|')`,
  )
  const sources = await evaluate(`document.querySelectorAll('article[id^="source-"]').length`)
  const external = await evaluate(
    `[...document.querySelectorAll('article[id^="source-"] a[href^="http"]')].length`,
  )
  const terms = await evaluate(`document.querySelectorAll('a[href^="/glossary#term-"]').length`)
  const latin = await evaluate(
    `(() => {
      const text = document.querySelector('.article-prose')?.innerText ?? ''
      return (text.match(/[A-Za-z]{3,}/g) || []).join(',')
    })()`,
  )
  record(`${id}: h1 renders`, h1.length > 5, h1.slice(0, 40))
  record(`${id}: 6+ sections with h2`, sections >= 6 && headings.split('|').length >= 6, `${sections} sections`)
  record(`${id}: sources visible with links`, sources > 0 && external > 0, `${sources} sources, ${external} links`)
  record(`${id}: glossary chips`, terms > 0, `${terms} chips`)
  record(`${id}: no stray Latin words`, latin === '', latin)

  const tocHash = await evaluate(`(() => {
    const link = document.querySelector('aside nav a[href^="#section-"]')
    if (!link) return null
    link.click()
    return link.getAttribute('href')
  })()`)
  await sleep(350)
  const hashState = await evaluate(
    `[location.hash, window.scrollY > 50, Boolean(document.querySelector(location.hash))].join(',')`,
  )
  record(`${id}: table-of-contents anchor works`, Boolean(tocHash) && hashState === `${tocHash},true,true`, `${tocHash} → ${hashState}`)

  await goto(`/learn/${id}`)
  const nextArticle = await evaluate(`(() => {
    const link = [...document.querySelectorAll('a[href^="/learn/"]')].find((a) => !a.getAttribute('href').includes('${id}') && !a.getAttribute('href').includes('/steps/'))
    if (!link) return null
    link.click()
    return link.getAttribute('href')
  })()`)
  await sleep(550)
  const moved = await evaluate(`location.pathname`)
  record(`${id}: related-article link resolves`, Boolean(nextArticle) && moved === nextArticle, `${nextArticle}`)

  await goto(`/learn/${id}`)
  const chip = await evaluate(`(() => {
    const link = document.querySelector('a[href^="/glossary#term-"]')
    if (!link) return null
    link.click()
    return link.getAttribute('href')
  })()`)
  await sleep(550)
  const termOk = await evaluate(`Boolean(document.querySelector(location.hash))`)
  record(`${id}: glossary chip resolves`, Boolean(chip) && termOk, `${chip}`)
  const bodyText = await evaluate(`document.body.innerText`)
  record(
    `${id}: no verification wording`,
    !['نیازمند بازبینی', 'تأیید نشده', 'needs_verification'].some((token) => bodyText.includes(token)),
  )
}

// Narrow viewport and light theme
await setViewport(390, 844)
await toggleTheme()
record('light theme active', (await evaluate(`document.documentElement.dataset.theme`)) === 'light')
for (const id of IDS) {
  await goto(`/learn/${id}`)
  const overflow = await evaluate(
    `document.documentElement.scrollWidth - document.documentElement.clientWidth`,
  )
  const sizes = await evaluate(`(() => {
    const h1 = document.querySelector('h1')
    const p = document.querySelector('.article-prose p')
    return [parseFloat(getComputedStyle(h1).fontSize), parseFloat(getComputedStyle(p).fontSize)].join(',')
  })()`)
  const [h1Size, pSize] = sizes.split(',').map(Number)
  record(`${id}: no overflow at 390px`, overflow <= 1, `${overflow}px`)
  record(`${id}: readable mobile type`, pSize >= 15 && h1Size >= 24, `h1 ${h1Size}px, p ${pSize}px`)
}

const shots = [
  ['/learn/occultation-theology', 'article-occultation-390-light'],
  ['/learn/succession-crisis-article', 'article-succession-390-light'],
]
const fs = await import('node:fs')
for (const [path, name] of shots) {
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
