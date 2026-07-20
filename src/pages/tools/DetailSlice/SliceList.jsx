import { downloadBlob } from '../../../lib/zipDownload'

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)}KB`
  return `${(bytes / 1024 / 1024).toFixed(2)}MB`
}

/**
 * 조각 목록. 이미지 생성 전에는 계획만, 생성 후에는 미리보기와 내려받기 버튼을 보여준다.
 */
function SliceList({ segments, results, onSelect, highlightIndex }) {
  const resultByIndex = new Map((results || []).map((r) => [r.index, r]))

  return (
    <section className="bg-white rounded-lg border border-gray-200">
      <h2 className="px-4 py-3 border-b border-gray-100 font-semibold text-sm text-gray-700">
        조각 목록
      </h2>

      <ul className="divide-y divide-gray-100 max-h-[65vh] overflow-y-auto">
        {segments.map((seg) => {
          const result = resultByIndex.get(seg.index)
          return (
            <li
              key={seg.index}
              className={`p-3 transition-colors ${
                highlightIndex === seg.index ? 'bg-blue-50' : ''
              }`}
            >
              <div className="flex gap-3 items-start">
                <button
                  type="button"
                  onClick={() => onSelect(seg.index)}
                  className="shrink-0 w-12 h-12 rounded bg-gray-100 overflow-hidden flex items-center justify-center text-xs font-bold text-gray-500 hover:ring-2 hover:ring-brand"
                  title="편집기에서 이 위치 보기"
                >
                  {result ? (
                    <img
                      src={result.url}
                      alt={`조각 ${seg.index + 1} 미리보기`}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    seg.index + 1
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    조각 {seg.index + 1}
                    {seg.tooTall && (
                      <span className="ml-2 text-xs text-red-600 font-normal">
                        높이 초과
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {seg.start}px ~ {seg.end}px · 높이 {seg.height}px
                  </p>
                  {result && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      {formatSize(result.blob.size)}
                    </p>
                  )}
                </div>

                {result && (
                  <button
                    type="button"
                    onClick={() => downloadBlob(result.blob, result.filename)}
                    className="btn-secondary text-xs shrink-0 px-2 py-1"
                  >
                    저장
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default SliceList
