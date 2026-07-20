import { useCallback, useState } from 'react'
import {
  ACCEPTED_FILE_TYPES,
  ACCEPTED_EXTENSIONS_LABEL,
  MAX_FILE_SIZE_MB,
} from '../lib/constants'

/**
 * 이미지 업로드 (드래그앤드롭 + 파일 선택).
 *
 * 세 가지 모습으로 쓰인다.
 *  - currentImage 를 주면: 올린 이미지 요약 카드 (한 장짜리 도구용)
 *  - compact 를 주면: "이미지 추가" 줄 (이미 여러 장 올린 상태)
 *  - 둘 다 없으면: 커다란 드롭 영역
 */
function ImageUploader({
  onUpload,
  currentImage,
  multiple = false,
  compact = false,
  maxSizeMB = MAX_FILE_SIZE_MB,
  hint,
}) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [error, setError] = useState('')

  const handleFiles = useCallback(
    (fileList) => {
      setError('')
      const files = Array.from(fileList || [])
      if (files.length === 0) return

      const accepted = []
      const rejected = []

      for (const file of files) {
        if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
          rejected.push(`${file.name} (형식)`)
        } else if (file.size > maxSizeMB * 1024 * 1024) {
          rejected.push(`${file.name} (용량)`)
        } else {
          accepted.push(file)
        }
      }

      if (rejected.length > 0) {
        setError(
          `건너뛴 파일 ${rejected.length}개: ${rejected.slice(0, 3).join(', ')}` +
            (rejected.length > 3 ? ' 외' : '')
        )
      }

      if (accepted.length > 0) {
        onUpload(multiple ? accepted : accepted[0])
      }
    },
    [onUpload, maxSizeMB, multiple]
  )

  const handleFileInput = (e) => {
    handleFiles(e.target.files)
    e.target.value = ''
  }

  const fileInput = (
    <input
      type="file"
      accept={ACCEPTED_FILE_TYPES.join(',')}
      multiple={multiple}
      onChange={handleFileInput}
      className="hidden"
    />
  )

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
              {fileInput}
            </label>
          </div>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>
      </section>
    )
  }

  if (compact) {
    return (
      <div className="mb-6">
        <label
          className={`
            flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed cursor-pointer transition-colors text-sm
            ${
              isDragOver
                ? 'border-brand bg-blue-50 text-brand'
                : 'border-gray-300 bg-white text-gray-600 hover:border-brand hover:text-brand'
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
            handleFiles(e.dataTransfer.files)
          }}
        >
          {fileInput}
          <span aria-hidden="true">＋</span>
          이미지 더 추가하기
        </label>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>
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
          handleFiles(e.dataTransfer.files)
        }}
      >
        {fileInput}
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
          {multiple && (
            <span className="block text-sm font-normal text-gray-500 mt-1">
              여러 장을 한 번에 올릴 수 있습니다
            </span>
          )}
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
