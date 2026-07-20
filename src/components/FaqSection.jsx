/**
 * 자주 묻는 질문.
 * 사람에게도 도움이 되고, 같은 내용이 FAQPage 구조화 데이터로도 나간다.
 * details/summary 라 자바스크립트 없이도 접히고, 크롤러는 안의 글을 다 읽는다.
 */
function FaqSection({ items, title = '자주 묻는 질문' }) {
  if (!items?.length) return null

  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold mb-4">{title}</h2>
      <div className="space-y-2">
        {items.map((item) => (
          <details
            key={item.q}
            className="group bg-white rounded-lg border border-gray-200 overflow-hidden"
          >
            <summary className="px-4 py-3 cursor-pointer font-medium text-gray-900 text-sm md:text-base list-none flex items-center justify-between gap-3 hover:bg-gray-50">
              <span>{item.q}</span>
              <span
                className="text-gray-400 transition-transform group-open:rotate-45 shrink-0"
                aria-hidden="true"
              >
                ＋
              </span>
            </summary>
            <p className="px-4 pb-4 text-sm text-gray-600 leading-relaxed">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  )
}

export default FaqSection
