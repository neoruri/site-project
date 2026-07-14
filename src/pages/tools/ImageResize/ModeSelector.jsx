function ModeSelector({ mode, onChange }) {
  return (
    <section className="mb-6 bg-white rounded-lg border border-gray-200 p-4 md:p-6">
      <h3 className="font-semibold mb-3 text-sm text-gray-700">크롭 모드</h3>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onChange('fill')}
          className={`
            p-3 rounded-md border-2 text-left transition-colors
            ${
              mode === 'fill'
                ? 'border-brand bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }
          `}
        >
          <div className="font-medium mb-1 text-gray-900">Fill (꽉 채움)</div>
          <p className="text-xs text-gray-500 leading-relaxed">
            중앙 크롭. 여백 없지만 상하좌우 일부 잘림. 상품 사진에 유리.
          </p>
        </button>
        <button
          type="button"
          onClick={() => onChange('fit')}
          className={`
            p-3 rounded-md border-2 text-left transition-colors
            ${
              mode === 'fit'
                ? 'border-brand bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }
          `}
        >
          <div className="font-medium mb-1 text-gray-900">Fit (여백)</div>
          <p className="text-xs text-gray-500 leading-relaxed">
            원본 비율 유지. 흰 여백 추가. 로고·긴 이미지에 유리.
          </p>
        </button>
      </div>
    </section>
  )
}

export default ModeSelector
