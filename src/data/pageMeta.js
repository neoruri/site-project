/**
 * 페이지별 SEO 메타데이터 — 단일 출처.
 *
 * 두 곳에서 함께 쓴다.
 *  1) 화면: SEO 컴포넌트가 path 로 찾아 <head> 에 넣는다
 *  2) 빌드: scripts/prerender.js 가 라우트별 HTML 에 미리 구워 넣는다
 *
 * 2번이 필요한 이유: 이 사이트는 자바스크립트로 그리는 SPA라,
 * 카카오톡·페이스북 같은 크롤러는 스크립트를 실행하지 않아
 * index.html 의 메타 태그만 보게 된다. 미리 구워 두지 않으면
 * 모든 페이지의 공유 미리보기가 똑같이 나온다.
 */
// Node 로 실행하는 빌드 스크립트도 이 파일을 읽는다.
// Node ESM 은 확장자를 생략할 수 없으므로 아래 import 에는 .js 를 붙여 둔다.
import { site, tools } from '../config/site.js'
import { imageResizeFaq, detailSliceFaq, siteFaq } from './faq.js'
import {
  websiteSchema,
  itemListSchema,
  faqSchema,
  softwareApplicationSchema,
  breadcrumbSchema,
} from '../lib/structuredData.js'

const imageResize = tools.find((t) => t.id === 'image-resize')
const detailSlice = tools.find((t) => t.id === 'detail-slice')
const activeTools = tools.filter((t) => t.status === 'active')

export const pageMeta = {
  '/': {
    title: `${site.name} — 쇼핑몰·웹 실무 무료 도구함`,
    description: site.description,
    keywords: site.keywords,
    schema: () => [
      websiteSchema(),
      itemListSchema(activeTools),
      faqSchema(siteFaq),
    ],
  },

  [imageResize.path]: {
    title: '다채널 상품 이미지 변환 — 스마트스토어·쿠팡·인스타 한 번에',
    description:
      '상품 사진을 올리면 스마트스토어·쿠팡·인스타그램·카톡 등 10개 채널 규격으로 한 번에 변환합니다. 여러 장 일괄 변환, 무료, 회원가입 없음, 이미지 외부 전송 없음.',
    keywords: [
      '이미지 리사이즈',
      '상품 이미지 변환',
      '스마트스토어 이미지 사이즈',
      '쿠팡 이미지 사이즈',
      '인스타 이미지 사이즈',
      '다채널 이미지 변환',
    ],
    schema: () => [
      softwareApplicationSchema(imageResize),
      faqSchema(imageResizeFaq),
      breadcrumbSchema([
        { label: imageResize.title, path: imageResize.path },
      ]),
    ],
  },

  [detailSlice.path]: {
    title: '상세페이지 자동 분할 — 스마트스토어 규격에 맞게 이미지 자르기',
    description:
      '긴 상세페이지 이미지를 섹션 여백에서 자동으로 잘라줍니다. 디자인이 중간에 잘리지 않도록 자를 위치를 직접 조정할 수 있습니다. 무료, 회원가입 없음, 이미지 외부 전송 없음.',
    keywords: [
      '상세페이지 분할',
      '상세페이지 자르기',
      '스마트스토어 상세페이지',
      '이미지 분할',
      '긴 이미지 자르기',
      '상세페이지 용량',
    ],
    schema: () => [
      softwareApplicationSchema(detailSlice),
      faqSchema(detailSliceFaq),
      breadcrumbSchema([{ label: detailSlice.title, path: detailSlice.path }]),
    ],
  },
}

/** 미리 구워 둘 라우트 목록 */
export const prerenderPaths = Object.keys(pageMeta)
