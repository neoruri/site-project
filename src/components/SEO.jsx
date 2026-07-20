import { Helmet } from 'react-helmet-async'
import { site } from '../config/site'
import { pageMeta } from '../data/pageMeta'

/**
 * 페이지별 메타 태그와 구조화 데이터.
 *
 * 기본값은 src/data/pageMeta.js 에서 path 로 찾아 쓴다.
 * 같은 값을 빌드 시 scripts/prerender.js 가 HTML 에 미리 구워 넣으므로
 * 여기 값과 그쪽 값이 어긋날 일이 없다.
 */
function SEO({
  path = '/',
  title,
  description,
  keywords,
  schema,
  image,
  type = 'website',
  noIndex = false,
}) {
  const preset = pageMeta[path] || {}

  const finalTitle = title || preset.title || site.name
  const finalDescription = description || preset.description || site.description
  const finalKeywords = (keywords || preset.keywords || site.keywords).join(', ')
  const canonical = `${site.url}${path}`
  const finalImage = image ? `${site.url}${image}` : `${site.url}${site.ogImage}`

  const resolvedSchema = schema ?? preset.schema?.()
  const schemas = resolvedSchema
    ? Array.isArray(resolvedSchema)
      ? resolvedSchema
      : [resolvedSchema]
    : []

  return (
    <Helmet>
      <html lang={site.language} />
      <title>{finalTitle}</title>
      <meta name="description" content={finalDescription} />
      <meta name="keywords" content={finalKeywords} />
      <link rel="canonical" href={canonical} />
      {noIndex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large" />
      )}

      <meta property="og:type" content={type} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={finalImage} />
      <meta property="og:locale" content={site.locale} />
      <meta property="og:site_name" content={site.name} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDescription} />
      <meta name="twitter:image" content={finalImage} />

      {schemas.map((s, i) => (
        <script type="application/ld+json" key={i}>
          {JSON.stringify(s)}
        </script>
      ))}
    </Helmet>
  )
}

export default SEO
