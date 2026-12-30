import { chromium } from 'playwright-core'
import { writeFile } from 'node:fs/promises'

const browser = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true, args: ['--no-sandbox'] })
const results = {}

for (const width of [320, 393, 820, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' })
  results[width] = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth,
    headings: [...document.querySelectorAll('h1,h2')].map(el => [el.tagName, el.textContent.trim()]),
    imageAltMissing: [...document.images].filter(image => !image.hasAttribute('alt')).map(image => image.src),
    projectLinks: [...document.querySelectorAll('.project-arrow')].map(link => link.href),
    projectLinkCounts: [...document.querySelectorAll('.project-card')].map(card => card.querySelectorAll('a').length),
    projectCount: document.querySelectorAll('.project-card').length,
    allContentImagesWebp: [...document.images].every(image => image.getAttribute('src').endsWith('.webp')),
    profileLinks: [...document.querySelectorAll('.profile-links a')].map(link => link.href),
    favicon: document.querySelector('link[rel="icon"]')?.getAttribute('href'),
    typedRoleVisible: getComputedStyle(document.querySelector('.typed-role')).width !== '0px',
    reducedMotionActive: matchMedia('(prefers-reduced-motion: reduce)').matches,
    reducedMotionPixelSweepStopped: ![...document.querySelector('.pixel-sweep').getContext('2d').getImageData(0, 0, 48, 48).data].some((value, index) => index % 4 === 3 && value > 0),
    skipLink: { active: document.activeElement?.className, top: getComputedStyle(document.querySelector('.skip-link')).top },
  }))
  await page.close()
}

const page = await browser.newPage({ viewport: { width: 393, height: 852 } })
await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' })
const pulseCounts = []
for (let sample = 0; sample < 12; sample += 1) {
  await page.waitForTimeout(140)
  pulseCounts.push(await page.locator('.pixel-sweep').evaluate(canvas => {
    const data = canvas.getContext('2d').getImageData(0, 0, 48, 48).data
    let litPixels = 0
    for (let index = 3; index < data.length; index += 4) if (data[index] > 0) litPixels += 1
    return litPixels
  }))
}
results.pixelPulseMax = Math.max(...pulseCounts)
results.pixelPulseHasOffBeat = pulseCounts.includes(0)
results.pixelPulseActive = pulseCounts.some(count => count > 0)
const initialToolkitPosition = await page.locator('.toolkit-track').evaluate(track => getComputedStyle(track).transform)
await page.waitForTimeout(1200)
results.toolkitLoopMoves = initialToolkitPosition !== await page.locator('.toolkit-track').evaluate(track => getComputedStyle(track).transform)
await page.getByRole('button', { name: 'Open menu' }).click()
results.menuOpen = await page.getByRole('navigation', { name: 'Mobile navigation' }).isVisible()
await page.keyboard.press('Escape')
results.escapeClosesMenu = await page.getByRole('navigation', { name: 'Mobile navigation' }).count() === 0
await page.route('**/api/contact', route => route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'Please try again later.' }) }))
await page.locator('[name=name]').fill('Test Person')
await page.locator('[name=email]').fill('test@example.com')
await page.locator('[name=projectType]').selectOption('Custom web application')
await page.locator('[name=message]').fill('This is a test message.')
await page.getByRole('button', { name: 'Send message' }).click()
results.formError = await page.getByRole('status').textContent()
await page.unroute('**/api/contact')
await page.route('**/api/contact', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, receiptSent: true }) }))
await page.getByRole('button', { name: 'Send message' }).click()
results.formSuccess = await page.getByRole('status').textContent()
results.formCleared = await page.locator('[name=name]').inputValue() === ''
await page.unroute('**/api/contact')
await page.route('**/api/contact', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, receiptSent: false }) }))
await page.locator('[name=name]').fill('Test Person')
await page.locator('[name=email]').fill('test@example.com')
await page.locator('[name=projectType]').selectOption('Custom web application')
await page.locator('[name=message]').fill('This is another test message.')
await page.getByRole('button', { name: 'Send message' }).click()
results.formReceiptWarning = await page.getByRole('status').textContent()
results.formClearedAfterReceiptFailure = await page.locator('[name=name]').inputValue() === ''
await page.close()

await writeFile('shots/audit.json', JSON.stringify(results, null, 2))
await browser.close()
