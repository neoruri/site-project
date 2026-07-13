import { Helmet } from 'react-helmet-async'
import { site } from '../config/site'

/**
 * SEO 메타 태그 관리 컴포넌트
 * 모든 페이지에서 사용. 페이지별 title/description을 props로 전달.
 */
function SEO({
  title,
  description,
  image,
  url,
  type = 'website',
  noIndex = false,
  keywords,
}) {
  const fullTitle = title ? `${title}` : site.name
  const fullDescription = description || site.description
  const fullUrl = url || site.url
  const fullImage = image || `${site.url}${site.ogImage}`
  const fullKeywords = (keywords || site.keywords).join(', ')

  return (
    <Helmet>
      <html lang={site.language} />
      <title>{fullTitle}</title>
      <meta name="description" content={fullDescription} />
      <meta name="keywords" content={fullKeywords} />
      <link rel="canonical" href={fullUrl} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}

      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={fullDescription} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:image" content={fullImage} />
      <meta property="og:locale" content={site.locale} />
      <meta property="og:site_name" content={site.name} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={fullDescription} />
      <meta name="twitter:image" content={fullImage} />
    </Helmet>
  )
}

export default SEO
