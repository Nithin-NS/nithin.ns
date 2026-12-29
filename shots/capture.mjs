import { chromium } from 'playwright-core'
import { writeFile } from 'node:fs/promises'

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',
  headless: true,
  args: ['--no-sandbox'],
})

const report = {}

for (const [name, viewport] of [
  ['desktop', { width: 1440, height: 900 }],
  ['tablet', { width: 820, height: 1180 }],
  ['mobile', { width: 393, height: 852 }],
]) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(2200)
  for (const image of await page.locator('.project-preview img').all()) {
    await image.scrollIntoViewIfNeeded()
    await image.evaluate(element => element.decode())
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForFunction(() => window.scrollY === 0)
  await page.screenshot({ path: `shots/${name}.png`, fullPage: true })
  await page.locator('.hero').screenshot({ path: `shots/${name}-hero.png` })
  if (name === 'mobile') {
    await page.locator('#work').evaluate(element => element.scrollIntoView({ block: 'start', behavior: 'instant' }))
    await page.screenshot({ path: 'shots/mobile-work.png' })
    await page.locator('#contact').evaluate(element => element.scrollIntoView({ block: 'start', behavior: 'instant' }))
    await page.screenshot({ path: 'shots/mobile-contact.png' })
  }
  report[name] = await page.evaluate(() => ({
    title: document.title,
    viewportWidth: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    font: getComputedStyle(document.querySelector('h1')).fontFamily,
    displayFontLoaded: document.fonts.check('16px "JetBrains Mono Variable"') && document.fonts.check('16px "Manrope Variable"'),
    heroVisible: !!document.querySelector('h1')?.getBoundingClientRect().width,
    projectCount: document.querySelectorAll('.project-card').length,
    brokenImages: [...document.images].filter(image => !image.complete || image.naturalWidth === 0).map(image => image.src),
  }))
  report[name].pageErrors = errors
  if (name === 'mobile') {
    await page.getByRole('button', { name: 'Open menu' }).click()
    report[name].mobileMenuOpened = await page.getByRole('navigation', { name: 'Mobile navigation' }).isVisible()
    await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'work' }).click()
    report[name].mobileMenuClosed = await page.getByRole('navigation', { name: 'Mobile navigation' }).count() === 0
  }
  await page.close()
}

await writeFile('shots/qa.json', JSON.stringify(report, null, 2))
await browser.close()
