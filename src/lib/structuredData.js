import { site } from '../config/site.js'

/** 절대 URL로 변환 (구조화 데이터는 상대 경로를 쓰면 안 된다) */
export function absoluteUrl(path = '/') {
  return `${site.url}${path}`
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.name,
    description: site.description,
    url: site.url,
    inLanguage: 'ko-KR',
  }
}

/**
 * 각 도구는 설치 없이 브라우저에서 쓰는 무료 웹 앱이다.
 * price 0을 명시해야 구글이 "무료"로 인식한다.
 */
export function softwareApplicationSchema(tool) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: tool.title,
    description: tool.description,
    url: absoluteUrl(tool.path),
    applicationCategory: 'DesignApplication',
    operatingSystem: 'Web',
    browserRequirements: 'JavaScript를 지원하는 최신 브라우저',
    inLanguage: 'ko-KR',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'KRW',
    },
  }
}

export function faqSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  }
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: '홈',
        item: site.url,
      },
      ...items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 2,
        name: item.label,
        item: absoluteUrl(item.path),
      })),
    ],
  }
}

export function itemListSchema(tools) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${site.name} 도구 목록`,
    itemListElement: tools.map((tool, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: tool.title,
      url: absoluteUrl(tool.path),
    })),
  }
}
