import SEO from '../components/SEO'
import ToolCard from '../components/ToolCard'
import FaqSection from '../components/FaqSection'
import { tools } from '../config/site'
import { siteFaq } from '../data/faq'

const highlights = [
  {
    title: '설치도 가입도 없이',
    body: '브라우저에서 바로 씁니다. 회원가입, 로그인, 프로그램 설치가 필요 없습니다.',
  },
  {
    title: '파일이 밖으로 나가지 않습니다',
    body: '모든 처리가 기기 안에서 이뤄집니다. 이미지를 서버로 올리지 않으니 미공개 상품 사진도 안심하고 쓸 수 있습니다.',
  },
  {
    title: '실무 규격에 맞춰 놨습니다',
    body: '스마트스토어·쿠팡·인스타 같은 채널의 권장 규격을 미리 넣어 뒀습니다. 숫자를 찾아볼 필요가 없습니다.',
  },
]

function HomePage() {
  return (
    <>
      <SEO path="/" />

      <section className="max-w-4xl mx-auto px-4 py-12 md:py-20 text-center">
        <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
          쇼핑몰·웹 실무를 위한
          <br />
          <span className="text-brand">무료 도구함</span>
        </h1>
        <p className="text-base md:text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
          상품 이미지 규격 맞추기, 상세페이지 나누기처럼 매번 손이 가는 일을
          몇 번의 클릭으로 끝냅니다. 전부 무료이고, 파일은 기기 밖으로 나가지
          않습니다.
        </p>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-12">
        <h2 className="text-xl md:text-2xl font-semibold mb-6">도구 목록</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-12">
        <h2 className="text-xl md:text-2xl font-semibold mb-6">
          이 도구함의 원칙
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-lg border border-gray-200 p-5"
            >
              <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-4">
        <FaqSection items={siteFaq} />
      </section>

      <div className="pb-20" />
    </>
  )
}

export default HomePage
