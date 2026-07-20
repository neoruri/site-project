import {
  imageSizePresets,
  presetCategories,
} from '../../../data/presets/imageSizes'

/**
 * 변환할 사이즈 선택. 각 줄에서 크롭 모드를 개별로 바꿀 수 있다.
 */
function PresetList({
  selectedIds,
  onChange,
  globalMode,
  modeOverrides,
  onModeOverride,
}) {
  const grouped = {}
  imageSizePresets.forEach((p) => {
    if (!grouped[p.category]) grouped[p.category] = []
    grouped[p.category].push(p)
  })

  const togglePreset = (id) => {
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onChange(next)
  }

  const toggleAll = (select) => {
    onChange(select ? new Set(imageSizePresets.map((p) => p.id)) : new Set())
  }

  const toggleCategory = (category, select) => {
    const next = new Set(selectedIds)
    grouped[category].forEach((p) => {
      if (select) next.add(p.id)
      else next.delete(p.id)
    })
    onChange(next)
  }

  return (
    <section className="mb-6 bg-white rounded-lg border border-gray-200 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="font-semibold text-sm text-gray-700">
          변환 사이즈 선택
          <span className="ml-2 text-gray-400 font-normal">
            ({selectedIds.size} / {imageSizePresets.length})
          </span>
        </h2>
        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => toggleAll(true)}
            className="text-brand hover:underline"
          >
            전체 선택
          </button>
          <span className="text-gray-300">|</span>
          <button
            type="button"
            onClick={() => toggleAll(false)}
            className="text-gray-500 hover:underline"
          >
            전체 해제
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {Object.entries(grouped).map(([category, presets]) => {
          const allSelected = presets.every((p) => selectedIds.has(p.id))
          return (
            <div key={category}>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  {presetCategories[category] || category}
                </h3>
                <button
                  type="button"
                  onClick={() => toggleCategory(category, !allSelected)}
                  className="text-xs text-gray-500 hover:text-brand"
                >
                  {allSelected ? '해제' : '모두 선택'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {presets.map((preset) => {
                  const checked = selectedIds.has(preset.id)
                  const effectiveMode = modeOverrides[preset.id] || globalMode
                  const isOverridden = Boolean(modeOverrides[preset.id])

                  return (
                    <div
                      key={preset.id}
                      className={`flex items-center gap-2 p-2 rounded border transition-colors ${
                        checked
                          ? 'border-brand bg-blue-50'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePreset(preset.id)}
                          className="rounded text-brand focus:ring-brand shrink-0"
                        />
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm font-medium text-gray-900 truncate">
                            {preset.channel} · {preset.label}
                          </span>
                          <span className="block text-xs text-gray-500">
                            {preset.width} × {preset.height} · {preset.aspectRatio}
                          </span>
                        </span>
                      </label>

                      <div
                        className={`flex rounded overflow-hidden border text-[11px] shrink-0 ${
                          isOverridden ? 'border-brand' : 'border-gray-300'
                        } ${checked ? '' : 'opacity-40'}`}
                        title="이 사이즈만 크롭 모드 지정"
                      >
                        {['fill', 'fit'].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => onModeOverride(preset.id, m)}
                            className={`px-1.5 py-1 transition-colors ${
                              effectiveMode === m
                                ? 'bg-brand text-white'
                                : 'bg-white text-gray-500 hover:bg-gray-100'
                            }`}
                          >
                            {m === 'fill' ? '채움' : '여백'}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default PresetList
