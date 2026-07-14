import { useCallback, useState } from 'react'
import {
  ACCEPTED_FILE_TYPES,
  ACCEPTED_EXTENSIONS_LABEL,
  MAX_FILE_SIZE_MB,
} from '../../../lib/constants'

function Uploader({ onUpload, currentImage }) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [error, setError] = useState('')

  const handleFile = useCallback(
    (file) => {
      setError('')
      if (!file) return

      if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
        setError(`지원하지 않는 파일 형식입니다. ${ACCEPTED_EXTENSIONS_LABEL}만 가능합니다.`)
        return
      }

      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        setError(`파일이 너무 큽니다. ${MAX_FILE_SIZE_MB}MB 이하만 가능합니다.`)
        return
      }

      onUpload(file)
    },
    [onUpload]
  )

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragOver(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleFileInput = (e) => {
    handleFile(e.target.files[0])
    e.target.value = ''
  }

  if (currentImage) {
    return (
      <section className="mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <img
              src={currentImage.dataUrl}
              alt="업로드된 이미지"
              className="w-full sm:w-40 md:w-48 h-40 md:h-48 object-contain bg-gray-100 rounded"
            />
            <div className="flex-1 space-y-2 text-sm w-full">
              <div>
                <span className="text-gray-500">파일: </span>
                <span className="font-medium break-all">{currentImage.file.name}</span>
              </div>
              <div>
                <span className="text-gray-500">원본 크기: </span>
                <span className="font-medium">
                  {currentImage.width} × {currentImage.height}px
                </span>
              </div>
              <div>
                <span className="text-gray-500">용량: </span>
                <span className="font-medium">
                  {(currentImage.file.size / 1024).toFixed(1)}KB
                </span>
              </div>
              <label className="btn-secondary cursor-pointer inline-block mt-3">
                다른 이미지 선택
                <input
                  type="file"
                  accept={ACCEPTED_FILE_TYPES.join(',')}
                  onChange={handleFileInput}
                  className="hidden"
                />
              </label>
            </div>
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
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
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
          {ACCEPTED_EXTENSIONS_LABEL} · 최대 {MAX_FILE_SIZE_MB}MB
        </p>
      </label>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </section>
  )
}

export default Uploader
