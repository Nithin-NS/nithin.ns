import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { adminEmail, clientEmail } from '../api/emailTemplates.js'

const sample = {
  name: 'Alex Morgan',
  email: 'alex@example.com',
  projectType: 'Custom web application',
  message: 'I would like to discuss a new client portal with you.\nThe project needs a Laravel backend and Vue frontend.',
}

await writeFile('shots/admin-email.html', adminEmail(sample).html)
await writeFile('shots/client-email.html', clientEmail(sample).html)

const browser = await chromium.launch({
  executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',
  headless: true,
  args: ['--no-sandbox'],
})

for (const kind of ['admin', 'client']) {
  for (const width of [700, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    await page.goto(pathToFileURL(resolve(`shots/${kind}-email.html`)).href)
    await page.screenshot({ path: `shots/${kind}-email${width === 390 ? '-mobile' : ''}.png`, fullPage: true })
    await page.close()
  }
}

await browser.close()
