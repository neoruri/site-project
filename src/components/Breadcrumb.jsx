import { Link } from 'react-router-dom'

/**
 * 화면에 보이는 현재 위치 표시.
 *
 * BreadcrumbList 구조화 데이터는 여기서 넣지 않는다.
 * src/data/pageMeta.js 에 페이지별로 모아 두었고, 빌드 시 HTML 에도 같은 내용이
 * 구워지기 때문에 여기서 또 넣으면 스키마가 두 번 들어간다.
 */
function Breadcrumb({ items }) {
  if (!items?.length) return null

  return (
    <nav aria-label="현재 위치" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
        <li>
          <Link to="/" className="hover:text-brand hover:underline">
            홈
          </Link>
        </li>
        {items.map((item, i) => (
          <li key={item.path} className="flex items-center gap-1.5">
            <span aria-hidden="true" className="text-gray-300">
              ›
            </span>
            {i === items.length - 1 ? (
              <span className="text-gray-700" aria-current="page">
                {item.label}
              </span>
            ) : (
              <Link to={item.path} className="hover:text-brand hover:underline">
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default Breadcrumb
