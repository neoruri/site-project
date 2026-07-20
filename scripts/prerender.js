/**
 * 빌드 후 라우트마다 HTML 파일을 만들어 메타 태그를 미리 넣어 둔다.
 *
 * 왜 필요한가: 이 사이트는 자바스크립트로 그리는 SPA다. 구글은 스크립트를
 * 실행해 주지만 카카오톡·페이스북·네이버의 공유 미리보기 크롤러는 대부분
 * 실행하지 않는다. 미리 넣어 두지 않으면 어떤 도구 링크를 공유하든
 * index.html 의 같은 제목·설명만 보이게 된다.
 *
 * 본문까지 그리지는 않는다. 공유 미리보기와 크롤러가 필요로 하는 것은
 * <head> 안의 메타 태그와 구조화 데이터이고, 본문은 구글이 스크립트를
 * 실행해 읽는다.
 *
 * 넣는 태그에는 data-prerendered="true" 를 붙인다. 화면이 뜨면 main.jsx 가
 * 이 표시가 붙은 태그를 걷어내고, SEO 컴포넌트가 같은 내용을 다시 넣는다.
 * (react-helmet-async 는 미리 있던 태그를 회수해 주지 않으므로 직접 지운다.)
 * 스크립트를 실행하지 않는 크롤러에게는 구워 둔 태그가 그대로 남는다.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pageMeta, prerenderPaths } from '../src/data/pageMeta.js'
import { site } from '../src/config/site.js'

const here = dirname(fileURLToPath(import.meta.url))
const distDir = resolve(here, '../dist')
const templatePath = join(distDir, 'index.html')

const START = '<!--seo-start-->'
const END = '<!--seo-end-->'

const escapeAttr = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

const escapeText = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// JSON-LD 안의 "<" 를 그대로 두면 </script> 가 섞여 스크립트가 잘릴 수 있다
const escapeJsonLd = (value) => JSON.stringify(value).replace(/</g, '\\u003c')

function buildHead(path) {
  const meta = pageMeta[path]
  const canonical = `${site.url}${path}`
  const image = `${site.url}${site.ogImage}`
  const keywords = (meta.keywords || site.keywords).join(', ')
  const schemas = meta.schema ? meta.schema() : []

  const tags = [
    `<title data-prerendered="true">${escapeText(meta.title)}</title>`,
    `<meta data-prerendered="true" name="description" content="${escapeAttr(meta.description)}" />`,
    `<meta data-prerendered="true" name="keywords" content="${escapeAttr(keywords)}" />`,
    `<meta data-prerendered="true" name="robots" content="index, follow, max-image-preview:large" />`,
    `<link data-prerendered="true" rel="canonical" href="${escapeAttr(canonical)}" />`,
    `<meta data-prerendered="true" property="og:type" content="website" />`,
    `<meta data-prerendered="true" property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta data-prerendered="true" property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta data-prerendered="true" property="og:url" content="${escapeAttr(canonical)}" />`,
    `<meta data-prerendered="true" property="og:image" content="${escapeAttr(image)}" />`,
    `<meta data-prerendered="true" property="og:locale" content="${escapeAttr(site.locale)}" />`,
    `<meta data-prerendered="true" property="og:site_name" content="${escapeAttr(site.name)}" />`,
    `<meta data-prerendered="true" name="twitter:card" content="summary_large_image" />`,
    `<meta data-prerendered="true" name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `<meta data-prerendered="true" name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    `<meta data-prerendered="true" name="twitter:image" content="${escapeAttr(image)}" />`,
    ...schemas.map(
      (schema) =>
        `<script data-prerendered="true" type="application/ld+json">${escapeJsonLd(schema)}</script>`
    ),
  ]

  return tags.join('\n    ')
}

const template = readFileSync(templatePath, 'utf8')

if (!template.includes(START) || !template.includes(END)) {
  throw new Error(
    `index.html 에서 ${START} / ${END} 표시를 찾지 못했습니다. 표시를 지우면 메타 태그를 넣을 수 없습니다.`
  )
}

const before = template.slice(0, template.indexOf(START) + START.length)
const after = template.slice(template.indexOf(END))

for (const path of prerenderPaths) {
  const html = `${before}\n    ${buildHead(path)}\n    ${after}`
  const outPath =
    path === '/'
      ? templatePath
      : join(distDir, path.replace(/^\//, ''), 'index.html')

  mkdirSync(dirname(outPath), { recursive: true })
  writeFileSync(outPath, html, 'utf8')
}

console.log(`메타 태그 삽입 완료 (${prerenderPaths.length}개 페이지)`)
