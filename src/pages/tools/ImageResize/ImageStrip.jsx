/**
 * 올린 이미지 목록. 눌러서 미리보기 대상을 바꾼다.
 */
function ImageStrip({ images, activeId, onSelect, onRemove, onClearAll }) {
  if (images.length <= 1) return null

  return (
    <section className="mb-6 bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-700">
          올린 이미지 {images.length}장
          <span className="ml-2 font-normal text-gray-400">
            눌러서 미리보기 전환
          </span>
        </h2>
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs text-gray-500 hover:text-red-600"
        >
          모두 지우기
        </button>
      </div>

      <ul className="flex gap-2 overflow-x-auto pb-1">
        {images.map((image) => (
          <li key={image.id} className="relative shrink-0">
            <button
              type="button"
              onClick={() => onSelect(image.id)}
              className={`block w-20 h-20 rounded overflow-hidden border-2 transition-colors ${
                image.id === activeId
                  ? 'border-brand ring-2 ring-brand/30'
                  : 'border-gray-200 hover:border-gray-400'
              }`}
              title={image.file.name}
            >
              <img
                src={image.previewUrl}
                alt={image.file.name}
                className="w-full h-full object-cover bg-gray-100"
              />
            </button>
            <button
              type="button"
              onClick={() => onRemove(image.id)}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 flex items-center justify-center rounded-full bg-white border border-gray-300 text-gray-500 text-xs shadow-sm hover:border-red-500 hover:text-red-600"
              aria-label={`${image.file.name} 제거`}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ImageStrip
