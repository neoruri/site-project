import { useRef, useState } from 'react'
import {
  addCutPoint,
  moveCutPoint,
  removeCutPoint,
} from '../../../lib/sliceAlgorithm'

const CANDIDATE_HIDE_DISTANCE = 20

/**
 * 자를 위치를 눈으로 보고 직접 고치는 편집기.
 *
 * - 파란 실선: 실제로 자를 위치 (드래그로 이동, X로 삭제)
 * - 회색 점선: 자동으로 찾은 여백 후보 (누르면 자를 위치로 추가)
 * - 이미지 아무 곳이나 누르면 그 위치에 새로 추가
 */
function SliceEditor({
  image,
  cuts,
  candidates,
  forced,
  segments,
  onCutsChange,
  scrollContainerRef,
  highlightIndex,
}) {
  const imageRef = useRef(null)
  const [dragIndex, setDragIndex] = useState(-1)

  const H = image.height
  const pct = (y) => `${(y / H) * 100}%`
  const forcedSet = new Set(forced)

  const yFromClientY = (clientY) => {
    const rect = imageRef.current?.getBoundingClientRect()
    if (!rect || rect.height === 0) return 0
    return Math.round(((clientY - rect.top) / rect.height) * H)
  }

  const handlePointerDown = (e, index) => {
    e.preventDefault()
    e.stopPropagation()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setDragIndex(index)
  }

  const handlePointerMove = (e) => {
    if (dragIndex === -1) return
    e.preventDefault()
    onCutsChange(moveCutPoint(cuts, dragIndex, yFromClientY(e.clientY), H))
  }

  const endDrag = (e) => {
    if (dragIndex === -1) return
    e.currentTarget.releasePointerCapture?.(e.pointerId)
    setDragIndex(-1)
  }

  const handleImageClick = (e) => {
    if (dragIndex !== -1) return
    onCutsChange(addCutPoint(cuts, yFromClientY(e.clientY), H))
  }

  // 이미 자를 위치가 잡힌 후보는 겹쳐 보이지 않게 숨긴다
  const visibleCandidates = candidates.filter(
    (c) => !cuts.some((cut) => Math.abs(cut - c) < CANDIDATE_HIDE_DISTANCE)
  )

  return (
    <section className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-gray-100">
        <div className="text-sm">
          <span className="font-medium text-gray-900">
            조각 {segments.length}개
          </span>
          <span className="text-gray-400 mx-2">·</span>
          <span className="text-gray-500">자를 위치 {cuts.length}개</span>
        </div>
        {cuts.length > 0 && (
          <button
            type="button"
            onClick={() => onCutsChange([])}
            className="text-xs text-gray-500 hover:text-red-600"
          >
            선 모두 지우기
          </button>
        )}
      </div>

      <div className="px-4 py-2 bg-blue-50 border-b border-blue-100 text-xs text-blue-800 leading-relaxed">
        이미지를 누르면 그 위치에 선이 추가됩니다. 선을 잡고 끌면 위치를 옮길 수
        있고, <strong>×</strong> 를 누르면 지워집니다.
      </div>

      <div
        ref={scrollContainerRef}
        className="relative overflow-y-auto max-h-[65vh] min-h-[320px] bg-gray-100"
      >
        <div className="relative">
          <img
            ref={imageRef}
            src={image.previewUrl}
            alt="상세페이지 원본"
            onClick={handleImageClick}
            className="w-full block select-none cursor-crosshair"
            draggable={false}
          />

          {/* 조각 구분용 옅은 배경 — 홀수 번째만 살짝 칠해 구간을 눈에 띄게 한다 */}
          {segments.map((seg) => (
            <div
              key={`seg-${seg.index}`}
              className={`absolute left-0 right-0 pointer-events-none transition-colors ${
                seg.tooTall
                  ? 'bg-red-500/10'
                  : highlightIndex === seg.index
                    ? 'bg-brand/20'
                    : seg.index % 2 === 1
                      ? 'bg-black/[0.04]'
                      : ''
              }`}
              style={{ top: pct(seg.start), height: pct(seg.height) }}
            />
          ))}

          {/* 조각 번호 */}
          {segments.map((seg) => (
            <div
              key={`label-${seg.index}`}
              className="absolute left-2 pointer-events-none"
              style={{ top: `calc(${pct(seg.start)} + 6px)` }}
            >
              <span
                className={`inline-block text-xs font-bold px-2 py-0.5 rounded shadow-sm ${
                  seg.tooTall
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-900/80 text-white'
                }`}
              >
                {seg.index + 1}
              </span>
            </div>
          ))}

          {/* 자동으로 찾은 여백 후보 */}
          {visibleCandidates.map((c) => (
            <button
              key={`cand-${c}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onCutsChange(addCutPoint(cuts, c, H))
              }}
              className="absolute left-0 right-0 h-6 -translate-y-1/2 group flex items-center"
              style={{ top: pct(c) }}
              title={`${c}px 위치에 선 추가`}
            >
              <span className="flex-1 border-t-2 border-dashed border-gray-400/70 group-hover:border-brand transition-colors" />
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/90 border border-gray-300 text-gray-500 group-hover:border-brand group-hover:text-brand transition-colors mr-1">
                + 여기서 자르기
              </span>
            </button>
          ))}

          {/* 실제로 자를 위치 */}
          {cuts.map((cut, i) => (
            <div
              key={`cut-${i}`}
              className="absolute left-0 right-0 -translate-y-1/2 z-10"
              style={{ top: pct(cut) }}
            >
              <div className="relative flex items-center h-7">
                <div
                  className={`absolute left-0 right-0 border-t-2 ${
                    forcedSet.has(cut) ? 'border-amber-500' : 'border-brand'
                  }`}
                />

                {/* 드래그 손잡이 */}
                <div
                  onPointerDown={(e) => handlePointerDown(e, i)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  className={`relative flex items-center gap-1 px-2 py-1 rounded-l text-[11px] font-medium text-white cursor-ns-resize touch-none shadow ${
                    forcedSet.has(cut) ? 'bg-amber-500' : 'bg-brand'
                  } ${dragIndex === i ? 'ring-2 ring-white' : ''}`}
                  title="끌어서 위치 조정"
                >
                  <span aria-hidden="true">⇅</span>
                  <span>{cut}px</span>
                </div>

                <div className="flex-1" />

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onCutsChange(removeCutPoint(cuts, i))
                  }}
                  className="relative w-7 h-7 flex items-center justify-center rounded-full bg-white border-2 border-gray-300 text-gray-500 hover:border-red-500 hover:text-red-600 shadow-sm mr-1"
                  aria-label={`${cut}px 위치의 선 삭제`}
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {forced.length > 0 && (
        <p className="px-4 py-2 text-xs text-amber-700 bg-amber-50 border-t border-amber-100">
          주황색 선은 여백을 찾지 못해 높이 제한에 맞춰 그은 선입니다. 디자인이
          잘릴 수 있으니 위치를 확인해 주세요.
        </p>
      )}
    </section>
  )
}

export default SliceEditor
