/**
 * 빌드 전에 public/sitemap.xml 을 만든다.
 * 도구 목록(src/config/site.js)에서 직접 읽으므로 도구를 추가하면 자동으로 반영된다.
 */
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { site, tools } from '../src/config/site.js'

const here = dirname(fileURLToPath(import.meta.url))
const outPath = resolve(here, '../public/sitemap.xml')

const today = new Date().toISOString().slice(0, 10)

const pages = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  ...tools
    .filter((tool) => tool.status === 'active')
    .map((tool) => ({
      path: tool.path,
      priority: '0.8',
      changefreq: 'monthly',
    })),
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (page) => `  <url>
    <loc>${site.url}${page.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`

writeFileSync(outPath, xml, 'utf8')
console.log(`sitemap.xml 생성 완료 (${pages.length}개 URL)`)
