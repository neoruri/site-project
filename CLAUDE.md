# Site Project — 쇼핑몰·웹 실무 무료 도구함

임시 폴더명 "site-project". 도메인 확정 후 실제 이름·URL로 변경 예정.

**허브 문서**: `E:\claude\rich_pj\CLAUDE.md` (사용자 프로필·전체 사이드 프로젝트 맥락)

## 프로젝트 위치

- **로컬**: `E:\claude\site-project`
- **GitHub**: https://github.com/neoruri/site-project
- **Vercel 배포**: https://site-project-eosin.vercel.app (main 브랜치 자동 배포)

## 콘셉트

쇼핑몰·웹 실무자를 위한 무료 도구 사이트. 여러 도구를 한 도메인에 모아 AdSense로 수익화.

## 도구 목록

1. **다채널 상품 이미지 변환** (`/tools/image-resize`) — 상품 사진 1장을 스마트스토어·쿠팡·인스타·카톡 등 10개 채널 사이즈로 zip 다운로드.
   기획서: `E:\claude\rich_pj\docs\tool01_multi_image_converter.md`
2. **상세페이지 자동 분할** (`/tools/detail-slice`) — 긴 상세페이지를 섹션 여백에서 자동 분할 + 수동 조정.

## SEO 구조 (중요)

이 사이트는 자바스크립트로 그리는 SPA다. 그대로 두면 두 가지가 깨진다.

1. **딥링크 404** — `/tools/xxx` 로 직접 들어오면 서버에 그런 파일이 없다.
   `vercel.json` 의 rewrite 로 모든 경로를 index.html 로 넘겨 해결한다. 이게 없으면
   구글이 도구 페이지를 색인할 수 없고 공유 링크도 전부 깨진다.
2. **공유 미리보기가 전부 같음** — 카카오톡·페이스북·네이버 크롤러는 스크립트를
   실행하지 않아 index.html 의 메타 태그만 본다.
   `scripts/prerender.js` 가 빌드 후 라우트별 HTML 을 만들어 메타·OG·JSON-LD 를
   미리 넣어 둔다.

### 메타데이터 단일 출처

`src/data/pageMeta.js` 에 페이지별 title·description·keywords·schema 를 모아 둔다.
화면(SEO 컴포넌트)과 빌드(prerender 스크립트)가 같은 파일을 읽으므로 값이 어긋나지 않는다.

**새 페이지를 추가하면 여기에도 반드시 항목을 추가할 것.** 빠뜨리면 그 페이지만
공유 미리보기가 엉뚱하게 나온다.

### 구워 넣은 태그 정리

prerender 가 넣은 태그에는 `data-prerendered="true"` 가 붙는다.
`src/main.jsx` 가 앱 시작 시 이 태그들을 지우고, SEO 컴포넌트가 같은 내용을 다시 넣는다.
(react-helmet-async v3 는 미리 있던 태그를 회수해 주지 않아 직접 지운다.)

### 빌드 순서

```
prebuild  → scripts/generateSitemap.js  (public/sitemap.xml 생성)
build     → vite build
postbuild → scripts/prerender.js        (dist/ 에 라우트별 HTML 생성)
```

`sitemap.xml` 은 도구 목록에서 자동 생성하므로 git 에 넣지 않는다.

## 테스트

```bash
npm test        # vitest 1회 실행
npm run test:watch
```

핵심 알고리즘은 캔버스/DOM에 의존하지 않는 순수 함수(`src/lib/sliceAlgorithm.js`)로 분리해
단위 테스트한다. 캔버스를 만지는 코드는 얇은 래퍼(`imageSlicer.js`)로 두고 테스트하지 않는다.
새 알고리즘을 추가할 때도 이 구조를 유지할 것.

## 기술 스택

- **Vite + React** (SPA)
- **Tailwind CSS 3** (모바일 우선 반응형)
- **react-router-dom** (라우팅)
- **react-helmet-async** (페이지별 SEO 메타 태그)
- **jszip** (zip 다운로드)
- **Canvas API** (브라우저 이미지 처리, 서버 없음)

## 아키텍처 원칙

1. **도구 추가 = 폴더 하나 추가**
   - `src/pages/tools/<도구이름>/` 생성 → `src/router.jsx`에 등록 → `src/config/site.js`의 `tools` 배열에 추가 → 홈 자동 노출
2. **데이터-UI 분리**
   - 프리셋은 `src/data/presets/`에서 관리, UI는 자동 반영
3. **재사용 로직 lib로**
   - Canvas·zip 등 공통 로직은 `src/lib/`
4. **SEO 우선**
   - 모든 페이지에 `<SEO />` 컴포넌트 필수, 시맨틱 HTML
5. **반응형 최우선**
   - Tailwind 모바일 우선 유틸 (`md:`, `lg:` 접두사로 점진적)
6. **확장 용이성**
   - 새 도구·프리셋·언어 추가 시 기존 코드 수정 최소화

## 폴더 구조

```
site-project/
├── public/
│   └── robots.txt
├── src/
│   ├── main.jsx              # 앱 진입점 (Router + Helmet)
│   ├── App.jsx               # 레이아웃 (Header + main + Footer)
│   ├── router.jsx            # 라우트 정의
│   ├── config/
│   │   └── site.js           # 사이트 전역 설정, 도구 등록
│   ├── data/
│   │   └── presets/
│   │       └── imageSizes.js # 이미지 사이즈 프리셋 (10개)
│   ├── pages/
│   │   ├── HomePage.jsx      # 홈 (도구 목록)
│   │   ├── NotFoundPage.jsx  # 404
│   │   └── tools/
│   │       └── ImageResize/
│   │           └── index.jsx # 도구 페이지
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   ├── SEO.jsx           # 메타 태그 관리
│   │   └── ToolCard.jsx      # 도구 카드
│   ├── lib/                  # 공통 유틸 (Canvas·zip·다운로드) - 다음 단계
│   ├── hooks/                # React 훅 - 필요 시
│   └── index.css             # Tailwind + 전역 스타일
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
├── index.html
├── package.json
└── CLAUDE.md
```

## 현재 진행 상황

- ✅ Vite + React 프로젝트 생성
- ✅ Tailwind CSS 3 설치 및 설정
- ✅ react-router-dom · react-helmet-async · jszip 설치
- ✅ 폴더 구조 세팅 (config·data·pages·components·router)
- ✅ 홈페이지, 404 페이지, ImageResize 페이지 뼈대
- ✅ Header · Footer · SEO · ToolCard 공통 컴포넌트
- ✅ 프리셋 데이터 10개 정의 (스마트스토어·쿠팡·인스타·페북·카톡·네이버블로그)
- ✅ HTML lang="ko" · robots.txt · 시맨틱 HTML 구조
- ✅ GitHub 리포지토리 연결 · Vercel 자동 배포 완성
- ✅ 도구 1: 다채널 이미지 변환 (Canvas 처리 · Fill/Fit · zip 다운로드)
- ✅ 도구 2: 상세페이지 자동 분할 (여백 자동 감지 + 수동 조정 + zip)
- ✅ 알고리즘 단위 테스트 47개 (vitest)
- ✅ 도구 1 확장: 여러 장 일괄 변환, 프리셋별 크롭 모드, 여백 배경색, JPG/PNG
- ✅ SEO 기반: SPA rewrite, 라우트별 프리렌더, 구조화 데이터, FAQ, 사이트맵, 브레드크럼
- ⏳ OG 대표 이미지 (`public/og-default.png`) — 아직 없어서 공유 시 썸네일이 안 뜬다
- ⏳ AdSense 준비 (개인정보처리방침·이용약관 페이지)
- ⏳ 도메인 확정 후 `src/config/site.js` 의 name·url 교체
      → url 은 정규 URL·OG·사이트맵·구조화 데이터에 모두 쓰이므로 반드시 함께 바꿀 것

## 개발 명령어

```bash
npm run dev      # 개발 서버 (http://localhost:5173/)
npm run build    # 프로덕션 빌드 → dist/
npm run preview  # 빌드 결과 로컬 미리보기
```

## 배포

Vercel 자동 배포 예정. GitHub 연결 후 push하면 자동 감지.

## 새 도구 추가 방법 (요약)

1. `src/pages/tools/<도구이름>/index.jsx` 생성
2. `src/router.jsx`에 `<Route>` 추가
3. `src/config/site.js`의 `tools` 배열에 메타데이터 등록
4. 필요 시 `src/data/`·`src/lib/`에 데이터·로직 추가
5. 홈페이지에 자동으로 카드 노출됨

## Fill vs Fit 정책

- **MVP**: 전역 토글 (전체 프리셋에 동일 모드 적용)
- **Phase 1.5**: 프리셋별 개별 선택 (`defaultMode` 필드 이미 준비됨)
- **Phase 2**: 크롭 위치 조정 편집기 (드래그로 상품 중심 이동)

각 프리셋 객체의 `defaultMode` 필드가 이미 있어서 개별 선택 UI만 붙이면 확장 완료.

## 함정 주의

- **CSS 대신 Tailwind 유틸 사용** — 커스텀 CSS 최소화
- **컴포넌트에 로직 직접 X** — 로직은 lib/·hooks/로 분리
- **하드코딩 X** — 프리셋·설정은 data/·config/에서
- **SEO 없는 페이지 X** — 모든 page에 `<SEO />` 필수
- **모바일 안 되면 배포 X** — 모바일 트래픽 60%+

## 관련 메모

- 사용자 프로필: `C:\Users\y-pc\.claude\projects\E--claude-rich-pj\memory\user_profile.md`
- 검증 원칙: `C:\Users\y-pc\.claude\projects\E--claude-rich-pj\memory\project_sidejob_validation.md`
- 웹 게임 프로젝트: `E:\claude\web-game\CLAUDE.md`
