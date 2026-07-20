import PreviewCard from './PreviewCard'
import { imageSizePresets } from '../../../data/presets/imageSizes'

function PreviewGrid({ results, globalMode, modeOverrides }) {
  const entries = Object.entries(results)
  if (entries.length === 0) return null

  const presetMap = {}
  imageSizePresets.forEach((p) => {
    presetMap[p.id] = p
  })

  return (
    <section>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
        {entries.map(([presetId, result]) => {
          const preset = presetMap[presetId]
          if (!preset) return null
          return (
            <PreviewCard
              key={presetId}
              result={result}
              preset={preset}
              mode={modeOverrides[presetId] || globalMode}
            />
          )
        })}
      </div>
    </section>
  )
}

export default PreviewGrid
