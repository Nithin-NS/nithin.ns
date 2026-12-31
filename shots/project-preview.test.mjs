import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 0 } })
await server.listen()
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({ executablePath: 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe', headless: true, args: ['--no-sandbox'] })

try {
  for (const [width, columns] of [[1440, 3], [820, 2], [393, 1]]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    const videoRequests = []
    page.on('request', request => { if (request.url().endsWith('.mp4')) videoRequests.push(request.url()) })
    await page.goto(url, { waitUntil: 'networkidle' })
    assert.equal(await page.locator('.project-card').count(), 6)
    assert.equal(await page.locator('.project-preview video').count(), 0)
    assert.equal(videoRequests.length, 0)
    assert.equal(await page.locator('.project-grid').evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length), columns)
    assert.equal(await page.locator('.project-preview').first().evaluate(element => Math.round(element.clientWidth / element.clientHeight * 100)), 133)
    assert.equal(await page.locator('.project-preview img').count(), 6)
    assert.equal(await page.locator('.project-card a').count(), 6)
    assert.equal(await page.locator('.section-heading > p').filter({ hasText: 'A selection of websites and applications' }).count(), 1)
    for (const image of await page.locator('.project-preview img').all()) {
      await image.scrollIntoViewIfNeeded()
      await image.evaluate(element => element.decode())
      assert.equal(await image.evaluate(element => element.naturalWidth), 640)
    }
    await page.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }))
    assert.equal(await page.locator('.site-header').evaluate(element => getComputedStyle(element).position), 'sticky')
    assert.equal(await page.locator('.site-header').evaluate(element => Math.round(element.getBoundingClientRect().top)), 0)

    if (width === 1440) {
      for (const card of await page.locator('.project-card').all()) {
        await card.hover()
        await card.locator('video.is-ready').waitFor({ timeout: 30000 })
        assert.deepEqual(await card.locator('video').evaluate(element => [element.paused, element.videoWidth, element.videoHeight]), [false, 640, 480])
        assert.equal(await card.locator('video').evaluate(element => getComputedStyle(element).transitionTimingFunction), 'ease-in')
        await page.mouse.move(0, 0)
        assert.equal(await page.locator('.project-preview video').count(), 0)
      }
      assert.equal(videoRequests.length, 6)
      assert.ok(videoRequests.some(request => request.endsWith('/works/cleffex/Cleffex-Matched-Gradient.mp4')))
      assert.ok(videoRequests.some(request => request.endsWith('/works/danisense/Danisense-Updated-Margins.mp4')))
    }
    await page.close()
  }

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.locator('.project-card').first().hover()
  assert.equal(await page.locator('.project-preview video').count(), 0)
  await page.close()
  console.log('Project previews: responsive grid, image-first load, hover playback, and reduced motion passed.')
} finally {
  await browser.close()
  await server.close()
}
