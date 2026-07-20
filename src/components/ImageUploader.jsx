import { useCallback, useState } from 'react'
import {
  ACCEPTED_FILE_TYPES,
  ACCEPTED_EXTENSIONS_LABEL,
  MAX_FILE_SIZE_MB,
} from '../lib/constants'

/**
 * 이미지 업로드 (드래그앤드롭 + 파일 선택).
 * 여러 도구에서 함께 쓴다.
 *
 * currentImage 형태: { file, previewUrl, width, height }
 */
function ImageUploader({
  onUpload,
  currentImage,
  maxSizeMB = MAX_FILE_SIZE_MB,
  hint,
}) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [error, setError] = useState('')

  const handleFile = useCallback(
    (file) => {
      setError('')
      if (!file) return

      if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
        setError(
          `지원하지 않는 파일 형식입니다. ${ACCEPTED_EXTENSIONS_LABEL}만 가능합니다.`
        )
        return
      }

      if (file.size > maxSizeMB * 1024 * 1024) {
        setError(`파일이 너무 큽니다. ${maxSizeMB}MB 이하만 가능합니다.`)
        return
      }

      onUpload(file)
    },
    [onUpload, maxSizeMB]
  )

  const handleFileInput = (e) => {
    handleFile(e.target.files[0])
    e.target.value = ''
  }

  if (currentImage) {
    return (
      <section className="mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex gap-4 items-start">
            <img
              src={currentImage.previewUrl}
              alt="업로드한 이미지 미리보기"
              className="w-20 h-20 object-contain bg-gray-100 rounded shrink-0"
            />
            <div className="flex-1 min-w-0 text-sm">
              <p className="font-medium text-gray-900 truncate">
                {currentImage.file.name}
              </p>
              <p className="text-gray-500 mt-1">
                {currentImage.width} × {currentImage.height}px ·{' '}
                {(currentImage.file.size / 1024 / 1024).toFixed(2)}MB
              </p>
            </div>
            <label className="btn-secondary cursor-pointer shrink-0 text-sm">
              변경
              <input
                type="file"
                accept={ACCEPTED_FILE_TYPES.join(',')}
                onChange={handleFileInput}
                className="hidden"
              />
            </label>
          </div>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>
      </section>
    )
  }

  return (
    <section className="mb-6">
      <label
        className={`
          block border-2 border-dashed rounded-lg p-8 md:p-16 text-center cursor-pointer transition-colors
          ${
            isDragOver
              ? 'border-brand bg-blue-50'
              : 'border-gray-300 bg-white hover:border-brand hover:bg-gray-50'
          }
        `}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragOver(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          setIsDragOver(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragOver(false)
          handleFile(e.dataTransfer.files[0])
        }}
      >
        <input
          type="file"
          accept={ACCEPTED_FILE_TYPES.join(',')}
          onChange={handleFileInput}
          className="hidden"
        />
        <svg
          className="mx-auto h-12 w-12 text-gray-400 mb-3"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M7 16a4 4 0 01-.88-7.9A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
        <p className="text-gray-700 font-medium">
          이미지를 여기에 드래그하거나{' '}
          <span className="text-brand underline">클릭해서 선택</span>
        </p>
        <p className="text-xs text-gray-500 mt-2">
          {hint || `${ACCEPTED_EXTENSIONS_LABEL} · 최대 ${maxSizeMB}MB`}
        </p>
      </label>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </section>
  )
}

export default ImageUploader
