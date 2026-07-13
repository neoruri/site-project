import SEO from '../../../components/SEO'
import { imageSizePresets } from '../../../data/presets/imageSizes'

function ImageResizePage() {
  return (
    <>
      <SEO
        title="다채널 상품 이미지 변환 — 스마트스토어·쿠팡·인스타 한 번에"
        description="상품 사진 1장을 업로드하면 스마트스토어·쿠팡·인스타그램·카톡 등 여러 채널 규격에 맞춰 자동 변환합니다. 무료·회원가입 없음·개인정보 안전."
        url="https://example.com/tools/image-resize"
      />

      <article className="max-w-4xl mx-auto px-4 py-8 md:py-12">
        <header className="mb-8">
          <h1 className="text-2xl md:text-4xl font-bold mb-2">
            다채널 상품 이미지 변환
          </h1>
          <p className="text-gray-600 leading-relaxed">
            상품 사진 1장을 업로드하면 스마트스토어·쿠팡·인스타·카톡 등 여러 채널 사이즈로 한 번에 변환합니다.
            <br />
            브라우저 안에서 처리되어 이미지가 외부로 전송되지 않습니다.
          </p>
        </header>

        <section className="bg-white rounded-lg border border-gray-200 p-6 md:p-8 mb-8">
          <p className="text-center text-gray-500 py-12">
            도구 UI는 다음 단계에서 구현합니다.
            <br />
            현재 프리셋 <strong>{imageSizePresets.length}개</strong> 준비됨.
          </p>
        </section>

        <section className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-3">지원 채널·사이즈</h2>
          <ul className="space-y-1 text-sm text-gray-700">
            {imageSizePresets.map((p) => (
              <li key={p.id}>
                <span className="font-medium">{p.channel}</span>
                <span className="text-gray-500 mx-2">·</span>
                <span>{p.label}</span>
                <span className="text-gray-400 ml-2">
                  {p.width}×{p.height}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </>
  )
}

export default ImageResizePage
