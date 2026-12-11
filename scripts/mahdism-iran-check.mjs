// Headless browser check for the C2 course «تاریخ اندیشه مهدویت در ایران».
// Usage: npx vite preview --port 5352 & node scripts/mahdism-iran-check.mjs
import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:5352'
const PORT = 9223
const lessons = [
  'mahdism-and-early-expectations',
  'ilkhanid-timurid-movements',
  'safavid-origins-and-mahdist-claims',
  'late-safavid-to-early-qajar',
  'qajar-shaykhism',
  'from-shaykhism-to-babism',
  'bab-claims-and-babi-movement',
  'babism-to-bahaism',
  'contemporary-mahdism',
]

const chrome = spawn(
  'google-chrome',
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--user-data-dir=/tmp/chrome-c2',
    '--no-first-run',
    '--disable-gpu',
    'about:blank',
  ],
  { stdio: 'ignore' },
)

let failures = 0
let checks = 0
const fail = (message) => {
  failures += 1
  console.log(`FAIL ${message}`)
}
const pass = (message) => {
  checks += 1
  console.log(`ok   ${message}`)
}

async function main() {
  let version
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      version = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json()
      break
    } catch {
      await sleep(250)
    }
  }
  if (!version) throw new Error('Chrome did not start')

  const target = await (
    await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(BASE)}`, { method: 'PUT' })
  ).json()

  const socket = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true })
    socket.addEventListener('error', reject, { once: true })
  })
  let nextId = 0
  const pending = new Map()
  socket.addEventListener('message', (event) => {
    const data = JSON.parse(event.data)
    const entry = pending.get(data.id)
    if (entry) {
      pending.delete(data.id)
      entry(data)
    }
  })
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      nextId += 1
      pending.set(nextId, resolve)
      socket.send(JSON.stringify({ id: nextId, method, params }))
    })

  await send('Page.enable')
  await send('Runtime.enable')

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })
    return result.result?.result?.value
  }

  const open = async (path, width, height) => {
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width < 600,
    })
    await send('Page.navigate', { url: BASE + path })
    for (let attempt = 0; attempt < 60; attempt += 1) {
      await sleep(120)
      const ready = await evaluate(
        "document.readyState === 'complete' && !!document.querySelector('h1')",
      )
      if (ready) break
    }
    await sleep(250)
  }

  for (const width of [1280, 390]) {
    await open('/learn/mahdism-iran', width, 900)
    const title = await evaluate('document.querySelector("h1")?.textContent?.trim() ?? ""')
    if (title.includes('تاریخ اندیشه مهدویت در ایران')) pass(`landing title @${width}`)
    else fail(`landing title @${width}: ${title}`)

    const links = await evaluate(
      'document.querySelectorAll(\'a[href^="/learn/mahdism-iran/"]\').length',
    )
    if (links === lessons.length) pass(`landing has ${links} lesson links @${width}`)
    else fail(`landing lesson links @${width}: ${links}`)

    const overflow = await evaluate(
      'document.documentElement.scrollWidth - document.documentElement.clientWidth',
    )
    if (overflow <= 1) pass(`no horizontal overflow @${width}`)
    else fail(`horizontal overflow @${width}: ${overflow}px`)

    for (const [index, slug] of lessons.entries()) {
      await open(`/learn/mahdism-iran/${slug}`, width, 900)
      const data = await evaluate(`(() => {
        const h1 = document.querySelector('h1')?.textContent?.trim() ?? ''
        const sections = document.querySelectorAll('.article-prose > section').length
        const toc = document.querySelectorAll('nav[aria-label="فهرست این درس"] a').length
        const sources = document.querySelectorAll('a[href^="http"]').length
        const chips = document.querySelectorAll('a[href^="/glossary#term-"]').length
        const next = !!document.querySelector('nav[aria-label="درس‌های دیگر"] a[href$="/' + '${slug}' + '"]')
        const text = document.body.innerText
        const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth
        return { h1, sections, toc, sources, chips, next, overflow,
          internal: /needs_verification|در انتظار بازبینی/.test(text) }
      })()`)

      const label = `${slug} @${width}`
      if (data.h1.length > 5) pass(`${label} title`)
      else fail(`${label} title`)
      if (data.sections >= 3) pass(`${label} ${data.sections} sections`)
      else fail(`${label} sections: ${data.sections}`)
      if (data.toc === data.sections) pass(`${label} toc ${data.toc}`)
      else fail(`${label} toc ${data.toc}/${data.sections}`)
      if (data.sources > 0) pass(`${label} sources ${data.sources}`)
      else fail(`${label} no source links`)
      if (data.chips > 0) pass(`${label} glossary chips ${data.chips}`)
      else fail(`${label} no glossary chips`)
      if (data.overflow <= 1) pass(`${label} no overflow`)
      else fail(`${label} overflow ${data.overflow}px`)
      if (!data.internal) pass(`${label} no internal status`)
      else fail(`${label} shows internal status`)

      // The first lesson has no previous link, so its nav holds a single link.
      const navLinks = await evaluate(
        '[...document.querySelectorAll(\'nav[aria-label="درس‌های دیگر"] a[href*="/learn/mahdism-iran/"]\')].map((a) => a.getAttribute("href"))',
      )
      const expectedPrev = index === 0 ? null : lessons[index - 1]
      if (expectedPrev === null) {
        if (navLinks.length === 1 && navLinks[0].includes(lessons[1])) pass(`${label} no prev link`)
        else fail(`${label} no prev link: ${navLinks.join(',')}`)
      } else if (navLinks.some((href) => href.includes(expectedPrev))) {
        pass(`${label} prev link`)
      } else {
        fail(`${label} prev link: ${navLinks.join(',')}`)
      }
    }
  }

  // Previous/next navigation actually moves between lessons.
  await open('/learn/mahdism-iran/mahdism-and-early-expectations', 1280, 900)
  await evaluate(
    'document.querySelectorAll(\'nav[aria-label="درس‌های دیگر"] a\')[0]?.click()',
  )
  await sleep(600)
  const href = await evaluate('location.pathname')
  if (href.endsWith(lessons[1])) pass('next link navigates')
  else fail(`next link navigates: ${href}`)

  socket.close()
}

main()
  .catch((error) => fail(`script error: ${error.message}`))
  .finally(() => {
    chrome.kill()
    console.log(`\n${checks} checks passed, ${failures} failed`)
    process.exitCode = failures === 0 ? 0 : 1
  })
