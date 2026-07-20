import { useState, useEffect, useCallback, useRef } from 'react'
import SEO from '../../../components/SEO'
import ImageUploader from '../../../components/ImageUploader'
import ModeSelector from './ModeSelector'
import PresetList from './PresetList'
import PreviewGrid from './PreviewGrid'
import { imageSizePresets } from '../../../data/presets/imageSizes'
import {
  getImageInfo,
  processImageForPreset,
} from '../../../lib/imageProcessor'
import { createZipFromResults, downloadBlob } from '../../../lib/zipDownload'

function ImageResizePage() {
  const [currentImage, setCurrentImage] = useState(null)
  const [selectedIds, setSelectedIds] = useState(
    new Set(imageSizePresets.map((p) => p.id))
  )
  const [mode, setMode] = useState('fill')
  const [results, setResults] = useState({})
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')

  // 미리보기용 objectURL은 직접 해제해야 메모리가 샌다
  const resultsRef = useRef(results)
  const previewUrlRef = useRef(null)

  useEffect(() => {
    resultsRef.current = results
  }, [results])

  useEffect(() => {
    return () => {
      Object.values(resultsRef.current).forEach((r) =>
        URL.revokeObjectURL(r.previewUrl)
      )
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  const handleUpload = useCallback(async (file) => {
    setError('')
    try {
      const info = await getImageInfo(file)
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
      const previewUrl = URL.createObjectURL(file)
      previewUrlRef.current = previewUrl

      setCurrentImage({
        file,
        previewUrl,
        width: info.width,
        height: info.height,
        element: info.element,
      })
    } catch (err) {
      setError(err.message || '이미지를 불러올 수 없습니다.')
    }
  }, [])

  useEffect(() => {
    if (!currentImage || selectedIds.size === 0) {
      setResults((prev) => {
        Object.values(prev).forEach((r) => URL.revokeObjectURL(r.previewUrl))
        return {}
      })
      return
    }

    let cancelled = false
    const newResults = {}

    const run = async () => {
      setIsProcessing(true)
      setProgress(0)
      setError('')

      try {
        const selected = imageSizePresets.filter((p) => selectedIds.has(p.id))
        for (let i = 0; i < selected.length; i++) {
          if (cancelled) return
          newResults[selected[i].id] = await processImageForPreset(
            currentImage.element,
            selected[i],
            mode,
            currentImage.file.name
          )
          if (!cancelled) setProgress((i + 1) / selected.length)
        }

        if (!cancelled) {
          setResults((prev) => {
            Object.values(prev).forEach((r) =>
              URL.revokeObjectURL(r.previewUrl)
            )
            return newResults
          })
        }
      } catch (err) {
        if (!cancelled) setError(err.message || '변환 중 오류가 발생했습니다.')
      } finally {
        if (!cancelled) setIsProcessing(false)
      }
    }

    run()

    return () => {
      cancelled = true
      // 도중에 취소되면 이미 만들어진 것들도 버려지므로 함께 해제한다
      Object.values(newResults).forEach((r) => URL.revokeObjectURL(r.previewUrl))
    }
  }, [currentImage, mode, selectedIds])

  const handleDownloadAll = async () => {
    const entries = Object.values(results)
    if (entries.length === 0) return
    try {
      const zipBlob = await createZipFromResults(entries)
      const baseName = currentImage
        ? currentImage.file.name.replace(/\.[^/.]+$/, '')
        : 'images'
      downloadBlob(zipBlob, `${baseName}_all.zip`)
    } catch (err) {
      setError(err.message || 'zip 생성에 실패했습니다.')
    }
  }

  const resultCount = Object.keys(results).length

  return (
    <>
      <SEO
        title="다채널 상품 이미지 변환 — 스마트스토어·쿠팡·인스타 한 번에"
        description="상품 사진 1장을 업로드하면 스마트스토어·쿠팡·인스타그램·카톡 등 여러 채널 규격에 맞춰 자동 변환합니다. 무료·회원가입 없음·개인정보 안전."
        keywords={[
          '이미지 리사이즈',
          '상품 이미지 변환',
          '스마트스토어 이미지 사이즈',
          '쿠팡 이미지',
          '인스타 이미지 사이즈',
          '다채널 이미지',
        ]}
      />

      <article className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        <header className="mb-8">
          <h1 className="text-2xl md:text-4xl font-bold mb-2">
            다채널 상품 이미지 변환
          </h1>
          <p className="text-gray-600 leading-relaxed">
            상품 사진 1장을 업로드하면 스마트스토어·쿠팡·인스타·카톡 등 여러 채널 사이즈로 한 번에 변환합니다.
            <br className="hidden md:block" />
            이미지가 서버로 전송되지 않고 브라우저에서만 처리됩니다.
          </p>
        </header>

        <ImageUploader onUpload={handleUpload} currentImage={currentImage} />

        {currentImage && (
          <>
            <ModeSelector mode={mode} onChange={setMode} />
            <PresetList selectedIds={selectedIds} onChange={setSelectedIds} />

            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded p-3 text-red-700 text-sm">
                {error}
              </div>
            )}

            {selectedIds.size === 0 ? (
              <div className="mb-6 text-center text-gray-500 py-8">
                변환할 사이즈를 하나 이상 선택하세요.
              </div>
            ) : isProcessing ? (
              <div className="mb-6 text-center text-gray-600 py-8">
                <div className="inline-flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-brand" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  변환 중... {Math.round(progress * 100)}%
                </div>
              </div>
            ) : resultCount > 0 ? (
              <>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                  <p className="text-sm text-gray-600">
                    {resultCount}개 이미지 변환 완료
                  </p>
                  <button
                    type="button"
                    onClick={handleDownloadAll}
                    className="btn-primary"
                  >
                    전체 zip 다운로드
                  </button>
                </div>
                <PreviewGrid results={results} />
              </>
            ) : null}
          </>
        )}
      </article>
    </>
  )
}

export default ImageResizePage
