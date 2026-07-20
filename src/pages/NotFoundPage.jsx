import { Link } from 'react-router-dom'
import SEO from '../components/SEO'

function NotFoundPage() {
  return (
    <>
      <SEO title="404 — 페이지를 찾을 수 없음" path="/404" noIndex />
      <section className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
        <p className="text-gray-600 mb-6">
          요청하신 페이지를 찾을 수 없습니다.
        </p>
        <Link to="/" className="btn-primary">
          홈으로 돌아가기
        </Link>
      </section>
    </>
  )
}

export default NotFoundPage
