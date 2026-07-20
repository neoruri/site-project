import { useState } from 'react'
import {
  SENSITIVITY_OPTIONS,
  MAX_SLICE_HEIGHT_OPTIONS,
  OUTPUT_FORMAT_OPTIONS,
} from '../../../lib/constants'

function SliceSettings({ settings, onChange, onReanalyze }) {
  const [showAdvanced, setShowAdvanced] = useState(false)

  const update = (patch) => onChange({ ...settings, ...patch })

  return (
    <section className="mb-6 bg-white rounded-lg border border-gray-200 p-4 md:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            여백 감지 감도
          </label>
          <div className="flex gap-1.5">
            {SENSITIVITY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                title={opt.hint}
                onClick={() => update({ sensitivity: opt.id })}
                className={`
                  flex-1 px-2 py-2 text-sm rounded-md border-2 transition-colors
                  ${
                    settings.sensitivity === opt.id
                      ? 'border-brand bg-blue-50 text-brand font-medium'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }
                `}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="max-slice-height"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            조각 최대 높이
          </label>
          <select
            id="max-slice-height"
            value={settings.maxSliceHeight}
            onChange={(e) =>
              update({ maxSliceHeight: Number(e.target.value) })
            }
            className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-md focus:border-brand focus:outline-none bg-white"
          >
            {MAX_SLICE_HEIGHT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
                {opt.hint ? ` — ${opt.hint}` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-sm text-gray-500 hover:text-brand flex items-center gap-1"
          aria-expanded={showAdvanced}
        >
          <span>{showAdvanced ? '▾' : '▸'}</span> 고급 설정
        </button>

        {showAdvanced && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="min-gap"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                최소 여백 높이
                <span className="ml-1 font-normal text-gray-400">
                  {settings.minGapHeight}px
                </span>
              </label>
              <input
                id="min-gap"
                type="range"
                min="8"
                max="120"
                step="4"
                value={settings.minGapHeight}
                onChange={(e) =>
                  update({ minGapHeight: Number(e.target.value) })
                }
                className="w-full accent-brand"
              />
              <p className="text-xs text-gray-500 mt-1">
                이보다 두꺼운 여백만 섹션 경계로 봅니다.
              </p>
            </div>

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
                    onClick={() => update({ format: opt.value })}
                    className={`
                      flex-1 px-2 py-2 text-sm rounded-md border-2 transition-colors
                      ${
                        settings.format === opt.value
                          ? 'border-brand bg-blue-50 text-brand font-medium'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }
                    `}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <button type="button" onClick={onReanalyze} className="btn-secondary text-sm">
          자동 감지 다시 실행
        </button>
        <span className="ml-2 text-xs text-gray-500">
          직접 조정한 내용은 사라집니다.
        </span>
      </div>
    </section>
  )
}

export default SliceSettings
