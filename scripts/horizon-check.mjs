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
const DEEP_IDS = [
  'what-is-civilization',
  'justice-and-the-desired-society',
  'reform-revolution-social-change',
  'peoples-role-in-history',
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

// ── Layer 2 («متن اصلی») ───────────────────────────────────────────────
const faToEn = (text) => text.replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
const waitForMain = () =>
  waitFor(
    `document.querySelectorAll('[id^="horizon-main-section-"]').length >= 4 && Boolean(document.querySelector('#horizon-layer-tab-main[aria-selected="true"]'))`,
    8000,
  )

await setViewport(1280, 900)
for (const id of IDS) {
  await goto(`/horizon/${id}?layer=main`)
  const loaded = await waitForMain()
  record(`${id} (main): layer loads from ?layer=main`, loaded)
  if (!loaded) continue
  const mainInfo = await evaluate(`(() => {
    const panel = document.getElementById('horizon-layer-panel')
    const heading = document.querySelector('main header .numeric')?.textContent ?? ''
    const paragraphs = [...panel.querySelectorAll('.article-prose p')].map((p) => p.innerText).join(' ')
    return {
      sections: panel.querySelectorAll('[id^="horizon-main-section-"]').length,
      selected: document.getElementById('horizon-layer-tab-main')?.getAttribute('aria-selected'),
      summarySelected: document.getElementById('horizon-layer-tab-summary')?.getAttribute('aria-selected'),
      heading,
      figures: panel.querySelectorAll('figure').length,
      keyIdea: panel.innerText.includes('ایدهٔ کلیدی'),
      table: document.querySelectorAll('[role="tablist"] [role="tab"]').length,
      toc: document.querySelectorAll('aside nav a[href^="#horizon-main-section-"]').length,
      latin: paragraphs.match(/[A-Za-z]{3,}/g) || [],
    }
  })()`)
  const minutes = Number(faToEn(mainInfo.heading).match(/(\d+)/)?.[1] ?? 0)
  record(
    `${id} (main): 4–6 headed sections`,
    mainInfo.sections >= 4 && mainInfo.sections <= 6,
    `${mainInfo.sections} sections`,
  )
  const expectedTabs = DEEP_IDS.includes(id) ? 3 : 2
  record(
    `${id} (main): all layer tabs with clear selected state`,
    mainInfo.table === expectedTabs && mainInfo.selected === 'true' && mainInfo.summarySelected === 'false',
    `${mainInfo.table} tabs`,
  )
  record(
    `${id} (main): reading time 5–8 min in header`,
    minutes >= 5 && minutes <= 8,
    mainInfo.heading.trim(),
  )
  record(
    `${id} (main): two images, key idea box and TOC entries`,
    mainInfo.figures === 2 && mainInfo.keyIdea && mainInfo.toc === mainInfo.sections,
    JSON.stringify({ figures: mainInfo.figures, keyIdea: mainInfo.keyIdea, toc: mainInfo.toc }),
  )
  record(
    `${id} (main): no stray Latin words in paragraphs`,
    mainInfo.latin.length === 0,
    mainInfo.latin.join(','),
  )
  record(`${id} (main): no overflow at 1280px`, (await overflow()) <= 1, `${await overflow()}px`)

  const imageInfo = await evaluate(`(async () => {
    const figures = [...document.querySelectorAll('#horizon-layer-panel figure')]
    const out = []
    for (const figure of figures) {
      figure.scrollIntoView({ block: 'center' })
      await new Promise((resolve) => setTimeout(resolve, 280))
      const img = figure.querySelector('img')
      const caption = figure.querySelector('figcaption')?.innerText ?? ''
      const link = figure.querySelector('figcaption a[href^="https://"]')?.getAttribute('href') ?? ''
      out.push({
        alt: img?.getAttribute('alt') ?? '',
        width: img?.getAttribute('width') ?? '',
        height: img?.getAttribute('height') ?? '',
        lazy: img?.getAttribute('loading') ?? '',
        complete: Boolean(img?.complete && img?.naturalWidth > 0),
        captionLength: caption.trim().length,
        source: link.startsWith('https://'),
      })
    }
    return out
  })()`)
  record(
    `${id} (main): images load with alt, caption, dimensions, lazy-loading and attribution`,
    imageInfo.length === 2 &&
      imageInfo.every(
        (image) =>
          image.complete &&
          image.alt.trim().length > 0 &&
          image.captionLength > 30 &&
          image.source &&
          image.lazy === 'lazy' &&
          image.width === '1200' &&
          image.height === '675',
      ),
    JSON.stringify(imageInfo),
  )
  record(
    `${id} (main): no overflow with images at 1280px`,
    (await overflow()) <= 1,
    `${await overflow()}px`,
  )
}

// Desktop screenshots of every Layer 2 page, scrolled to the first inline image
for (const id of IDS) {
  await goto(`/horizon/${id}?layer=main`)
  if (!(await waitForMain())) continue
  await evaluate(`document.querySelector('#horizon-layer-panel figure')?.scrollIntoView({ block: 'start' })`)
  await sleep(420)
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(`/tmp/horizon-main-${id}-1280-dark.png`, Buffer.from(shot.data, 'base64'))
}

// Selector, shareable URL, keyboard and focus/scroll behaviour
await goto('/horizon/what-is-civilization')
record(
  'summary layer is the default under the plain URL',
  (await evaluate(`document.getElementById('horizon-layer-tab-summary')?.getAttribute('aria-selected')`)) === 'true' &&
    (await evaluate(`location.search`)) === '',
)
await evaluate(`document.getElementById('horizon-layer-tab-main')?.click()`)
record('clicking the main tab loads Layer 2 and updates the URL', await waitForMain() && (await evaluate(`location.search`)) === '?layer=main')
const panelA11y = await evaluate(`({
  role: document.getElementById('horizon-layer-panel')?.getAttribute('role'),
  labelledby: document.getElementById('horizon-layer-panel')?.getAttribute('aria-labelledby'),
  controls: document.getElementById('horizon-layer-tab-main')?.getAttribute('aria-controls'),
})`)
record(
  'tab and panel roles are wired together',
  panelA11y.role === 'tabpanel' &&
    panelA11y.labelledby === 'horizon-layer-tab-main' &&
    panelA11y.controls === 'horizon-layer-panel',
  JSON.stringify(panelA11y),
)
const nextLayerHref = await evaluate(
  `document.querySelector('nav[aria-label="مقاله‌های دیگر"] a[href*="/horizon/"]')?.getAttribute('href') ?? ''`,
)
record(
  'article navigation keeps the selected layer',
  nextLayerHref.includes('?layer=main'),
  nextLayerHref,
)

await evaluate(`document.getElementById('horizon-layer-tab-main')?.focus()`)
await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 })
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 })
await sleep(350)
record(
  'ArrowRight moves to the summary tab in RTL',
  (await evaluate(`document.getElementById('horizon-layer-tab-summary')?.getAttribute('aria-selected')`)) === 'true' &&
    (await evaluate(`document.activeElement?.id`)) === 'horizon-layer-tab-summary' &&
    (await evaluate(`location.search`)) === '',
)
await evaluate(`document.getElementById('horizon-layer-tab-summary')?.focus()`)
await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 })
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 })
record(
  'ArrowLeft moves back to the main tab in RTL',
  (await waitForMain()) &&
    (await evaluate(`document.activeElement?.id`)) === 'horizon-layer-tab-main' &&
    (await evaluate(`location.search`)) === '?layer=main',
)

// Scroll reset when switching from far down the page
await evaluate(`window.scrollTo(0, document.body.scrollHeight)`)
await sleep(200)
await evaluate(`document.getElementById('horizon-layer-tab-summary')?.click()`)
await sleep(900)
const resetState = await evaluate(`({
  scrollY: Math.round(window.scrollY),
  focused: document.activeElement?.id,
  selected: document.getElementById('horizon-layer-tab-summary')?.getAttribute('aria-selected'),
})`)
record(
  'switching layers resets scroll and keeps focus on the selected tab',
  resetState.scrollY <= 700 && resetState.focused === 'horizon-layer-tab-summary' && resetState.selected === 'true',
  JSON.stringify(resetState),
)

// Top-of-page screenshot with the selector visible
await goto('/horizon/what-is-civilization?layer=main')
await waitForMain()
{
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync('/tmp/horizon-main-top-1280-dark.png', Buffer.from(shot.data, 'base64'))
}

// Narrow viewport, light theme, multi-image pages
await setViewport(390, 844)
await toggleTheme()
record('light theme active for Layer 2 mobile', (await evaluate(`document.documentElement.dataset.theme`)) === 'light')
for (const id of ['how-domination-and-colonialism-work', 'waiting-and-social-responsibility', 'from-belief-to-action']) {
  await goto(`/horizon/${id}?layer=main`)
  const loaded = await waitForMain()
  record(`${id} (main, 390px): loads`, loaded)
  if (!loaded) continue
  await evaluate(`document.querySelector('#horizon-layer-panel figure')?.scrollIntoView({ block: 'center' })`)
  await sleep(350)
  const mobileInfo = await evaluate(`(() => {
    const images = [...document.querySelectorAll('#horizon-layer-panel figure img')]
    const dir = getComputedStyle(document.documentElement).direction
    const p = document.querySelector('#horizon-layer-panel .article-prose p')
    return {
      imagesLoaded: images.every((img) => img.complete && img.naturalWidth > 0),
      dir,
      fontSize: p ? parseFloat(getComputedStyle(p).fontSize) : 0,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }
  })()`)
  record(
    `${id} (main, 390px): images load, RTL, readable type, no overflow`,
    mobileInfo.imagesLoaded && mobileInfo.dir === 'rtl' && mobileInfo.fontSize >= 15 && mobileInfo.overflow <= 1,
    JSON.stringify(mobileInfo),
  )
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(`/tmp/horizon-main-${id}-390-light.png`, Buffer.from(shot.data, 'base64'))
}
await goto('/horizon/how-domination-and-colonialism-work?layer=main')
await waitForMain()
{
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync('/tmp/horizon-main-top-390-light.png', Buffer.from(shot.data, 'base64'))
}
await toggleTheme()
await setViewport(1280, 900)

// ── Layer 3 («مطالعه عمیق‌تر») ────────────────────────────────────────────
const waitForDeep = () =>
  waitFor(
    `document.querySelectorAll('[id^="horizon-deep-section-"]').length >= 2 && Boolean(document.querySelector('#horizon-layer-tab-deep[aria-selected="true"]'))`,
    8000,
  )
const ensureTheme = async (theme) => {
  const current = await evaluate(`document.documentElement.dataset.theme`)
  if (current !== theme) await toggleTheme()
}

await ensureTheme('dark')
for (const id of DEEP_IDS) {
  await goto(`/horizon/${id}?layer=deep`)
  const loaded = await waitForDeep()
  record(`${id} (deep): layer loads from ?layer=deep`, loaded)
  if (!loaded) continue
  const deepInfo = await evaluate(`(() => {
    const panel = document.getElementById('horizon-layer-panel')
    const heading = document.querySelector('main header .numeric')?.textContent ?? ''
    const proseParagraphs = [...panel.querySelectorAll('.article-prose p')]
    const prose = proseParagraphs.map((p) => p.innerText).join(' ')
    const citeLinks = [...panel.querySelectorAll('a[href^="#horizon-deep-source-"]')]
    const resolved = citeLinks.filter((a) => document.getElementById(a.getAttribute('href').slice(1))).length
    const backLinks = [...panel.querySelectorAll('#horizon-deep-bibliography a[href^="#horizon-deep-"]')]
      .filter((a) => !a.getAttribute('href').startsWith('#horizon-deep-source-'))
    return {
      table: document.querySelectorAll('[role="tablist"] [role="tab"]').length,
      selectedDeep: document.getElementById('horizon-layer-tab-deep')?.getAttribute('aria-selected'),
      selectedMain: document.getElementById('horizon-layer-tab-main')?.getAttribute('aria-selected'),
      selectedSummary: document.getElementById('horizon-layer-tab-summary')?.getAttribute('aria-selected'),
      heading: heading.trim(),
      sections: panel.querySelectorAll('[id^="horizon-deep-section-"]').length,
      central: panel.innerText.includes('سؤال محوری پژوهش'),
      terms: panel.querySelectorAll('#horizon-deep-terms article').length,
      perspectives: panel.querySelectorAll('#horizon-deep-perspectives article').length,
      questions: panel.querySelectorAll('#horizon-deep-questions ol > li').length,
      guided: panel.querySelectorAll('#horizon-deep-guided article').length,
      sources: panel.querySelectorAll('#horizon-deep-bibliography ol > li').length,
      citationCount: citeLinks.length,
      resolved,
      backLinks: backLinks.length,
      toc: document.querySelectorAll('aside nav a[href^="#horizon-deep-"]').length,
      latin: prose.match(/[A-Za-z]{3,}/g) || [],
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      bibliographyAlwaysVisible: Boolean(document.getElementById('horizon-deep-bibliography')),
    }
  })()`)
  const minutes = Number(faToEn(deepInfo.heading).match(/(\d+)/)?.[1] ?? 0)
  record(
    `${id} (deep): three tabs with deep selected`,
    deepInfo.table === 3 &&
      deepInfo.selectedDeep === 'true' &&
      deepInfo.selectedMain === 'false' &&
      deepInfo.selectedSummary === 'false',
    JSON.stringify({ table: deepInfo.table, deep: deepInfo.selectedDeep }),
  )
  record(
    `${id} (deep): reading time 8–12 min in header`,
    minutes >= 8 && minutes <= 12,
    deepInfo.heading,
  )
  record(
    `${id} (deep): central question and study sections`,
    deepInfo.central && deepInfo.sections >= 2 && deepInfo.sections <= 6,
    `${deepInfo.sections} sections`,
  )
  record(
    `${id} (deep): terms, perspectives, questions and guided reading`,
    deepInfo.terms >= 5 &&
      deepInfo.terms <= 7 &&
      deepInfo.perspectives >= 2 &&
      deepInfo.questions >= 3 &&
      deepInfo.questions <= 5 &&
      deepInfo.guided === 3,
    JSON.stringify({
      terms: deepInfo.terms,
      perspectives: deepInfo.perspectives,
      questions: deepInfo.questions,
      guided: deepInfo.guided,
    }),
  )
  record(
    `${id} (deep): visible bibliography with back-links`,
    deepInfo.sources >= 5 &&
      deepInfo.sources <= 8 &&
      deepInfo.backLinks >= 5 &&
      deepInfo.bibliographyAlwaysVisible,
    JSON.stringify({ sources: deepInfo.sources, backLinks: deepInfo.backLinks }),
  )
  record(
    `${id} (deep): inline citations all resolve to bibliography entries`,
    deepInfo.citationCount >= 5 && deepInfo.resolved === deepInfo.citationCount,
    `${deepInfo.resolved}/${deepInfo.citationCount}`,
  )
  record(
    `${id} (deep): table of contents lists every Layer 3 block`,
    deepInfo.toc === deepInfo.sections + 6,
    `${deepInfo.toc} links for ${deepInfo.sections} sections + 6 blocks`,
  )
  record(
    `${id} (deep): no stray Latin words in Persian prose`,
    deepInfo.latin.length === 0,
    deepInfo.latin.join(','),
  )
  record(`${id} (deep): no overflow at 1280px`, deepInfo.overflow <= 1, `${deepInfo.overflow}px`)
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(`/tmp/horizon-deep-${id}-1280-dark.png`, Buffer.from(shot.data, 'base64'))
}

// Selector behaviour, URL states, citation navigation and lazy loading
await goto('/horizon/what-is-civilization')
const summaryResources = await evaluate(
  `performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => /article-0[1-4]-/.test(name))`,
)
record(
  'summary layer loads no Layer 2/3 article chunks',
  summaryResources.length === 0,
  summaryResources.join(','),
)
const selectorLabels = await evaluate(
  `[...document.querySelectorAll('[role="tablist"] [role="tab"]')].map((tab) => tab.textContent.trim())`,
)
record(
  'selector offers the three layers in order',
  JSON.stringify(selectorLabels) ===
    JSON.stringify(['خلاصه و آشنایی', 'متن اصلی', 'مطالعه عمیق‌تر']),
  JSON.stringify(selectorLabels),
)
await evaluate(`document.getElementById('horizon-layer-tab-deep')?.click()`)
const deepFromClick = await waitForDeep()
const deepResources = await evaluate(
  `performance.getEntriesByType('resource').map((entry) => entry.name).filter((name) => /article-0[1-4]-/.test(name))`,
)
record(
  'selecting deep loads one lazy chunk and updates the URL',
  deepFromClick && (await evaluate(`location.search`)) === '?layer=deep' && deepResources.length === 1,
  JSON.stringify(deepResources),
)
const deepA11y = await evaluate(`({
  role: document.getElementById('horizon-layer-panel')?.getAttribute('role'),
  labelledby: document.getElementById('horizon-layer-panel')?.getAttribute('aria-labelledby'),
  controls: document.getElementById('horizon-layer-tab-deep')?.getAttribute('aria-controls'),
})`)
record(
  'deep tab and panel roles are wired together',
  deepA11y.role === 'tabpanel' &&
    deepA11y.labelledby === 'horizon-layer-tab-deep' &&
    deepA11y.controls === 'horizon-layer-panel',
  JSON.stringify(deepA11y),
)
const deepNavHref = await evaluate(
  `document.querySelector('nav[aria-label="مقاله‌های دیگر"] a[href*="/horizon/"]')?.getAttribute('href') ?? ''`,
)
record(
  'article navigation keeps the deep layer',
  deepNavHref.includes('?layer=deep'),
  deepNavHref,
)
await goto('/horizon/what-is-civilization?layer=bogus')
record(
  'invalid layer value falls back to the summary layer',
  (await evaluate(`document.getElementById('horizon-layer-tab-summary')?.getAttribute('aria-selected')`)) === 'true' &&
    (await evaluate(`document.querySelectorAll('[id^="horizon-section-"]').length`)) >= 2,
)
await goto('/horizon/what-is-civilization?layer=deep')
await waitForDeep()
await evaluate(`document.querySelector('#horizon-layer-panel .article-prose a[href^="#horizon-deep-source-"]')?.click()`)
await sleep(500)
const citationJump = await evaluate(`({
  hash: location.hash,
  targetVisible: (() => {
    const id = location.hash.slice(1)
    const target = id ? document.getElementById(id) : null
    if (!target) return false
    const rect = target.getBoundingClientRect()
    return rect.top >= -20 && rect.top <= window.innerHeight * 0.8
  })(),
})`)
record(
  'inline citation jumps to the bibliography entry',
  citationJump.hash.startsWith('#horizon-deep-source-') && citationJump.targetVisible,
  JSON.stringify(citationJump),
)
await evaluate(`document.querySelector('#horizon-deep-bibliography a[href^="#horizon-deep-"]:not([href^="#horizon-deep-source-"])')?.click()`)
await sleep(500)
const backJump = await evaluate(`({
  hash: location.hash,
  visible: (() => {
    const id = location.hash.slice(1)
    const target = id ? document.getElementById(id) : null
    if (!target) return false
    const rect = target.getBoundingClientRect()
    return rect.top >= -200 && rect.top <= window.innerHeight * 0.6
  })(),
})`)
record(
  'bibliography back-link returns to the first citation context',
  backJump.hash.startsWith('#horizon-deep-') && backJump.visible,
  JSON.stringify(backJump),
)

// Keyboard roving across three tabs in RTL
await goto('/horizon/what-is-civilization?layer=deep')
await waitForDeep()
await evaluate(`document.getElementById('horizon-layer-tab-deep')?.focus()`)
await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 })
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39 })
await sleep(450)
record(
  'ArrowRight moves from deep to main in RTL',
  (await waitForMain()) &&
    (await evaluate(`document.activeElement?.id`)) === 'horizon-layer-tab-main' &&
    (await evaluate(`location.search`)) === '?layer=main',
)
await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 })
await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 })
await sleep(450)
record(
  'ArrowLeft moves from main back to deep in RTL',
  (await waitForDeep()) &&
    (await evaluate(`document.activeElement?.id`)) === 'horizon-layer-tab-deep' &&
    (await evaluate(`location.search`)) === '?layer=deep',
)
await evaluate(`window.scrollTo(0, document.body.scrollHeight)`)
await sleep(200)
await evaluate(`document.getElementById('horizon-layer-tab-summary')?.click()`)
const resetReached = await waitFor(
  `window.scrollY <= 700 && document.activeElement?.id === 'horizon-layer-tab-summary'`,
  4000,
)
const deepReset = await evaluate(`({
  scrollY: Math.round(window.scrollY),
  focused: document.activeElement?.id,
  selected: document.getElementById('horizon-layer-tab-summary')?.getAttribute('aria-selected'),
  search: location.search,
})`)
record(
  'switching from deep resets scroll and focus to the summary tab',
  resetReached &&
    deepReset.scrollY <= 700 &&
    deepReset.focused === 'horizon-layer-tab-summary' &&
    deepReset.selected === 'true' &&
    deepReset.search === '',
  JSON.stringify(deepReset),
)

// Desktop light screenshots of two studies
await setViewport(1280, 900)
await ensureTheme('light')
for (const id of ['justice-and-the-desired-society', 'reform-revolution-social-change']) {
  await goto(`/horizon/${id}?layer=deep`)
  if (!(await waitForDeep())) continue
  await evaluate(`document.getElementById('horizon-deep-terms')?.scrollIntoView({ block: 'start' })`)
  await sleep(350)
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(`/tmp/horizon-deep-${id}-1280-light.png`, Buffer.from(shot.data, 'base64'))
}

// Mobile 390px, light theme: three studies including the longest bibliography
await setViewport(390, 844)
await ensureTheme('light')
for (const [id, target] of [
  ['what-is-civilization', '#horizon-deep-bibliography'],
  ['justice-and-the-desired-society', '#horizon-deep-terms'],
  ['peoples-role-in-history', '#horizon-deep-guided'],
]) {
  await goto(`/horizon/${id}?layer=deep`)
  const loaded = await waitForDeep()
  record(`${id} (deep, 390px): loads`, loaded)
  if (!loaded) continue
  const mobileInfo = await evaluate(`({
    dir: getComputedStyle(document.documentElement).direction,
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    fontSize: (() => {
      const p = document.querySelector('#horizon-deep-section-1 p')
      return p ? parseFloat(getComputedStyle(p).fontSize) : 0
    })(),
    citationsResolved: [...document.querySelectorAll('#horizon-layer-panel a[href^="#horizon-deep-source-"]')]
      .every((a) => Boolean(document.getElementById(a.getAttribute('href').slice(1)))),
  })`)
  record(
    `${id} (deep, 390px): RTL, readable type, no overflow, citations resolve`,
    mobileInfo.dir === 'rtl' &&
      mobileInfo.overflow <= 1 &&
      mobileInfo.fontSize >= 15 &&
      mobileInfo.citationsResolved,
    JSON.stringify(mobileInfo),
  )
  await evaluate(`document.querySelector('${target}')?.scrollIntoView({ block: 'start' })`)
  await sleep(350)
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync(`/tmp/horizon-deep-${id}-390-light.png`, Buffer.from(shot.data, 'base64'))
}
await goto('/horizon/what-is-civilization?layer=deep')
if (await waitForDeep()) {
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  fs.writeFileSync('/tmp/horizon-deep-top-390-light.png', Buffer.from(shot.data, 'base64'))
}
await ensureTheme('dark')
await setViewport(1280, 900)

record('no browser console errors', exceptions.length === 0, exceptions.join(' | '))

const failed = results.filter((entry) => !entry.ok)
console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
if (failed.length > 0) process.exitCode = 1
ws.close()
