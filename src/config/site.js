// 사이트 전역 설정
// 도메인 확정 후 name·url을 실제 값으로 변경할 것.
// url은 정규 URL·OG 태그·사이트맵·구조화 데이터에 모두 쓰이므로
// 실제 서비스 주소와 다르면 검색 노출이 어긋난다.

export const site = {
  name: 'Site Project',
  shortName: 'SP',
  description:
    '쇼핑몰·웹 실무자를 위한 무료 도구함. 상품 이미지 변환, 상세페이지 분할을 회원가입 없이 브라우저에서 바로 처리합니다.',
  url: 'https://site-project-eosin.vercel.app',
  locale: 'ko_KR',
  language: 'ko',
  author: 'neoruri',
  keywords: [
    '이미지 리사이즈',
    '상품 이미지 변환',
    '스마트스토어 이미지',
    '쇼핑몰 도구',
    '무료 이미지 변환',
    '다채널 이미지',
  ],
  ogImage: '/og-default.png',
  themeColor: '#2563eb',
}

// 도구 등록
// 새 도구 추가: 이 배열에 객체 하나 추가하면 홈에 자동 노출
export const tools = [
  {
    id: 'image-resize',
    slug: 'image-resize',
    title: '다채널 상품 이미지 변환',
    shortTitle: '이미지 변환',
    description:
      '상품 사진 1장을 스마트스토어·쿠팡·인스타·카톡 등 여러 채널 사이즈로 한 번에 변환',
    keywords: [
      '이미지 리사이즈',
      '상품 이미지 변환',
      '스마트스토어 이미지',
      '다채널 이미지',
    ],
    path: '/tools/image-resize',
    status: 'active',
    category: 'image',
  },
  {
    id: 'detail-slice',
    slug: 'detail-slice',
    title: '상세페이지 자동 분할',
    shortTitle: '상세페이지 분할',
    description:
      '긴 상세페이지 이미지를 섹션 여백에서 자동으로 잘라줍니다. 자를 위치는 직접 조정할 수 있습니다',
    keywords: [
      '상세페이지 분할',
      '상세페이지 자르기',
      '스마트스토어 상세페이지',
      '이미지 분할',
    ],
    path: '/tools/detail-slice',
    status: 'active',
    category: 'image',
  },
]

export const categories = {
  image: '이미지',
  seo: 'SEO',
  productivity: '생산성',
}
