import {
  OUTPUT_FORMAT_OPTIONS,
  BACKGROUND_OPTIONS,
} from '../../../lib/constants'

/**
 * 크롭 모드 / 여백 배경 / 저장 형식.
 *
 * 크롭 모드는 전체 기본값이다. 프리셋마다 다르게 하고 싶으면 아래 목록에서 개별로 바꾼다.
 */
function OutputSettings({
  mode,
  onModeChange,
  background,
  onBackgroundChange,
  format,
  onFormatChange,
  showBackground,
  hasOverrides,
  onResetOverrides,
}) {
  const isPng = format === 'image/png'

  return (
    <section className="mb-6 bg-white rounded-lg border border-gray-200 p-4 md:p-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold text-sm text-gray-700">크롭 모드</h2>
        {hasOverrides && (
          <button
            type="button"
            onClick={onResetOverrides}
            className="text-xs text-gray-500 hover:text-brand"
          >
            개별 설정 초기화
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onModeChange('fill')}
          className={`p-3 rounded-md border-2 text-left transition-colors ${
            mode === 'fill'
              ? 'border-brand bg-blue-50'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="font-medium mb-1 text-gray-900">Fill (꽉 채움)</div>
          <p className="text-xs text-gray-500 leading-relaxed">
            중앙 크롭. 여백 없지만 상하좌우 일부 잘림. 상품 사진에 유리.
          </p>
        </button>
        <button
          type="button"
          onClick={() => onModeChange('fit')}
          className={`p-3 rounded-md border-2 text-left transition-colors ${
            mode === 'fit'
              ? 'border-brand bg-blue-50'
              : 'border-gray-200 hover:border-gray-300'
          }`}
        >
          <div className="font-medium mb-1 text-gray-900">Fit (여백)</div>
          <p className="text-xs text-gray-500 leading-relaxed">
            원본 비율 유지. 여백이 생김. 로고·긴 이미지에 유리.
          </p>
        </button>
      </div>

      {hasOverrides && (
        <p className="mt-2 text-xs text-gray-500">
          일부 사이즈는 아래 목록에서 개별로 지정돼 있습니다. 위 버튼을 누르면
          전체가 다시 같은 모드로 맞춰집니다.
        </p>
      )}

      <div className="mt-5 pt-5 border-t border-gray-100 grid gap-5 sm:grid-cols-2">
        {showBackground && (
          <div>
            <span className="block text-sm font-medium text-gray-700 mb-2">
              여백 배경
            </span>
            <div className="flex flex-wrap gap-1.5">
              {BACKGROUND_OPTIONS.map((opt) => {
                const disabled = opt.value === null && !isPng
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => onBackgroundChange(opt.value)}
                    title={disabled ? 'PNG로 저장할 때만 쓸 수 있습니다' : opt.label}
                    className={`px-2.5 py-1.5 text-xs rounded-md border-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                      background === opt.value && !disabled
                        ? 'border-brand bg-blue-50 text-brand font-medium'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
              <label
                className={`flex items-center gap-1.5 px-2 py-1.5 text-xs rounded-md border-2 cursor-pointer transition-colors ${
                  background &&
                  !BACKGROUND_OPTIONS.some((o) => o.value === background)
                    ? 'border-brand bg-blue-50 text-brand font-medium'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                <input
                  type="color"
                  value={background || '#ffffff'}
                  onChange={(e) => onBackgroundChange(e.target.value)}
                  className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
                  aria-label="여백 배경색 직접 선택"
                />
                직접
              </label>
            </div>
          </div>
        )}

        <div>
          <span className="block text-sm font-medium text-gray-700 mb-2">
            저장 형식
          </span>
          <div className="flex gap-1.5">
            {OUTPUT_FORMAT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                title={opt.hint}
                onClick={() => onFormatChange(opt.value)}
                className={`flex-1 px-2 py-2 text-sm rounded-md border-2 transition-colors ${
                  format === opt.value
                    ? 'border-brand bg-blue-50 text-brand font-medium'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default OutputSettings
