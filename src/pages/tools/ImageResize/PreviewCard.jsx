import { downloadBlob } from '../../../lib/zipDownload'

function PreviewCard({ result, preset, mode }) {
  return (
    <article className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
      <div className="bg-gray-100 aspect-square flex items-center justify-center overflow-hidden">
        <img
          src={result.previewUrl}
          alt={`${preset.channel} ${preset.label}`}
          className="max-w-full max-h-full object-contain"
          loading="lazy"
        />
      </div>
      <div className="p-3 flex-1 flex flex-col">
        <h3 className="font-medium text-sm text-gray-900 truncate">
          {preset.channel}
        </h3>
        <p className="text-xs text-gray-600 mb-1 truncate">{preset.label}</p>
        <p className="text-xs text-gray-400 mb-3">
          {preset.width} × {preset.height}
          <span className="ml-1">· {mode === 'fit' ? '여백' : '채움'}</span>
        </p>
        <button
          type="button"
          onClick={() => downloadBlob(result.blob, result.filename)}
          className="w-full btn-secondary text-sm mt-auto"
        >
          다운로드
        </button>
      </div>
    </article>
  )
}

export default PreviewCard
