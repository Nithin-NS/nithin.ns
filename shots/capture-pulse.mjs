import { chromium } from 'playwright-core'

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',
  headless: true,
  args: ['--no-sandbox'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' })
await page.waitForFunction(() => {
  const canvas = document.querySelector('.pixel-sweep')
  if (!canvas) return false
  const data = canvas.getContext('2d').getImageData(0, 0, 48, 48).data
  let count = 0
  for (let index = 3; index < data.length; index += 4) if (data[index]) count += 1
  return count === 3
})
await page.locator('.portrait-window').screenshot({ path: 'shots/portrait-pulse.png' })
await browser.close()
