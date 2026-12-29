import { readFile, writeFile } from 'node:fs/promises'

const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL
const configuredUrl = process.env.SITE_URL || (productionDomain ? `https://${productionDomain}` : '')
let siteOrigin = ''

if (configuredUrl) {
  const url = new URL(configuredUrl)
  if (url.protocol !== 'https:' && url.hostname !== 'localhost') throw new Error('SITE_URL must use HTTPS.')
  siteOrigin = url.origin
}

const indexPath = 'dist/index.html'
let html = await readFile(indexPath, 'utf8')
const siteMeta = siteOrigin
  ? `<link rel="canonical" href="${siteOrigin}/" />
    <meta property="og:url" content="${siteOrigin}/" />
    <meta property="og:image" content="${siteOrigin}/images/nithin-pixel.webp" />
    <meta property="og:image:alt" content="Pixel art portrait of Nithin N S" />
    <meta name="twitter:image" content="${siteOrigin}/images/nithin-pixel.webp" />`
  : ''
html = html.replace('<!-- SEO_PRODUCTION_URL -->', siteMeta)
await writeFile(indexPath, html)

const robots = `User-agent: *\nAllow: /\n${siteOrigin ? `Sitemap: ${siteOrigin}/sitemap.xml\n` : ''}`
await writeFile('dist/robots.txt', robots)
if (siteOrigin) {
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${siteOrigin}/</loc></url>
</urlset>
`)
}
