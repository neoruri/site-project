import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import SEO from '../../../components/SEO'
import FaqSection from '../../../components/FaqSection'
import Breadcrumb from '../../../components/Breadcrumb'
import ImageUploader from '../../../components/ImageUploader'
import ImageStrip from './ImageStrip'
import OutputSettings from './OutputSettings'
import PresetList from './PresetList'
import PreviewGrid from './PreviewGrid'
import { imageSizePresets } from '../../../data/presets/imageSizes'
import { imageResizeFaq } from '../../../data/faq'
import { getImageInfo, renderPreset } from '../../../lib/imageProcessor'
import {
  createZipFromResults,
  downloadBlob,
  toSafeFolderName,
} from '../../../lib/zipDownload'
import { tools } from '../../../config/site'

const toolMeta = tools.find((t) => t.id === 'image-resize')

let uid = 0

function ImageResizePage() {
  const [images, setImages] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [selectedIds, setSelectedIds] = useState(
    new Set(imageSizePresets.map((p) => p.id))
  )
  const [globalMode, setGlobalMode] = useState('fill')
  const [modeOverrides, setModeOverrides] = useState({})
  const [background, setBackground] = useState('#ffffff')
  const [format, setFormat] = useState('image/jpeg')

  const [results, setResults] = useState({})
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isExporting, setIsExporting] = useState(false)
  const [exportProgress, setExportProgress] = useState(0)
  const [error, setError] = useState('')

  const resultsRef = useRef(results)
  const imagesRef = useRef(images)

  useEffect(() => {
    resultsRef.current = results
  }, [results])
  useEffect(() => {
    imagesRef.current = images
  }, [images])

  // 페이지를 떠날 때 남아있는 objectURL 정리
  useEffect(() => {
    return () => {
      Object.values(resultsRef.current).forEach((r) =>
        URL.revokeObjectURL(r.previewUrl)
      )
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl))
    }
  }, [])

  const activeImage = useMemo(
    () => images.find((img) => img.id === activeId) || images[0] || null,
    [images, activeId]
  )

  const selectedPresets = useMemo(
    () => imageSizePresets.filter((p) => selectedIds.has(p.id)),
    [selectedIds]
  )

  const showBackground = useMemo(
    () =>
      selectedPresets.some(
        (p) => (modeOverrides[p.id] || globalMode) === 'fit'
      ),
    [selectedPresets, modeOverrides, globalMode]
  )

  const handleUpload = useCallback(async (files) => {
    setError('')
    try {
      const loaded = await Promise.all(
        files.map(async (file) => {
          const info = await getImageInfo(file)
          return {
            id: `img-${++uid}`,
            file,
            previewUrl: URL.createObjectURL(file),
            width: info.width,
            height: info.height,
            element: info.element,
          }
        })
      )
      setImages((prev) => [...prev, ...loaded])
      setActiveId((prev) => prev ?? loaded[0]?.id ?? null)
    } catch (err) {
      setError(err.message || '이미지를 불러올 수 없습니다.')
    }
  }, [])

  const handleRemoveImage = useCallback((id) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id)
      if (target) URL.revokeObjectURL(target.previewUrl)
      return prev.filter((img) => img.id !== id)
    })
    setActiveId((prev) => (prev === id ? null : prev))
  }, [])

  const handleClearAll = useCallback(() => {
    setImages((prev) => {
      prev.forEach((img) => URL.revokeObjectURL(img.previewUrl))
      return []
    })
    setActiveId(null)
  }, [])

  const handleGlobalMode = useCallback((mode) => {
    setGlobalMode(mode)
    setModeOverrides({}) // 전체 기본값을 바꾸면 개별 지정은 없앤다
  }, [])

  const handleModeOverride = useCallback(
    (presetId, mode) => {
      setModeOverrides((prev) => {
        const next = { ...prev }
        if (mode === globalMode) delete next[presetId]
        else next[presetId] = mode
        return next
      })
    },
    [globalMode]
  )

  // 미리보기는 지금 보고 있는 이미지 한 장만 만든다.
  // 여러 장을 다 만들면 설정을 건드릴 때마다 수십 장을 다시 그리게 된다.
  useEffect(() => {
    if (!activeImage || selectedPresets.length === 0) {
      setResults((prev) => {
        Object.values(prev).forEach((r) => URL.revokeObjectURL(r.previewUrl))
        return {}
      })
      return
    }

    let cancelled = false
    const created = []

    const run = async () => {
      setIsProcessing(true)
      setProgress(0)
      setError('')

      try {
        const next = {}
        for (let i = 0; i < selectedPresets.length; i++) {
          if (cancelled) return
          const preset = selectedPresets[i]
          const { blob, filename } = await renderPreset(
            activeImage.element,
            preset,
            {
              mode: modeOverrides[preset.id] || globalMode,
              background,
              format,
              originalName: activeImage.file.name,
            }
          )
          const previewUrl = URL.createObjectURL(blob)
          created.push(previewUrl)
          next[preset.id] = { blob, filename, previewUrl }
          if (!cancelled) setProgress((i + 1) / selectedPresets.length)
        }

        if (!cancelled) {
          setResults((prev) => {
            Object.values(prev).forEach((r) =>
              URL.revokeObjectURL(r.previewUrl)
            )
            return next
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
      // 도중에 취소되면 만들어 둔 미리보기도 버려진다
      created.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [
    activeImage,
    selectedPresets,
    globalMode,
    modeOverrides,
    background,
    format,
  ])

  const handleDownloadActive = async () => {
    const entries = Object.values(results)
    if (entries.length === 0) return
    try {
      const zipBlob = await createZipFromResults(entries)
      downloadBlob(zipBlob, `${toSafeFolderName(activeImage.file.name)}.zip`)
    } catch (err) {
      setError(err.message || 'zip 생성에 실패했습니다.')
    }
  }

  const handleExportAll = async () => {
    if (images.length === 0 || selectedPresets.length === 0) return

    setIsExporting(true)
    setExportProgress(0)
    setError('')

    try {
      const items = []
      const total = images.length * selectedPresets.length
      let done = 0

      for (const image of images) {
        for (const preset of selectedPresets) {
          const { blob, filename } = await renderPreset(image.element, preset, {
            mode: modeOverrides[preset.id] || globalMode,
            background,
            format,
            originalName: image.file.name,
          })
          items.push({
            blob,
            filename,
            folder:
              images.length > 1 ? toSafeFolderName(image.file.name) : undefined,
          })
          done++
          setExportProgress((done / total) * 0.9)
        }
      }

      const zipBlob = await createZipFromResults(items, (p) =>
        setExportProgress(0.9 + p * 0.1)
      )
      downloadBlob(zipBlob, `images_${images.length}장.zip`)
    } catch (err) {
      setError(err.message || 'zip 생성에 실패했습니다.')
    } finally {
      setIsExporting(false)
    }
  }

  const resultCount = Object.keys(results).length
  const totalFiles = images.length * selectedPresets.length

  return (
    <>
      <SEO path={toolMeta.path} />

      <article className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        <Breadcrumb items={[{ label: toolMeta.title, path: toolMeta.path }]} />

        <header className="mb-8">
          <h1 className="text-2xl md:text-4xl font-bold mb-2">
            다채널 상품 이미지 변환
          </h1>
          <p className="text-gray-600 leading-relaxed">
            상품 사진을 올리면 스마트스토어·쿠팡·인스타·카톡 등 여러 채널
            사이즈로 한 번에 변환합니다. 여러 장을 한꺼번에 처리할 수 있습니다.
            <br className="hidden md:block" />
            이미지가 서버로 전송되지 않고 브라우저에서만 처리됩니다.
          </p>
        </header>

        <ImageUploader
          onUpload={handleUpload}
          multiple
          compact={images.length > 0}
        />

        {error && (
          <div
            role="alert"
            className="mb-6 bg-red-50 border border-red-200 rounded p-3 text-red-700 text-sm"
          >
            {error}
          </div>
        )}

        {images.length > 0 && (
          <>
            <ImageStrip
              images={images}
              activeId={activeImage?.id}
              onSelect={setActiveId}
              onRemove={handleRemoveImage}
              onClearAll={handleClearAll}
            />

            <OutputSettings
              mode={globalMode}
              onModeChange={handleGlobalMode}
              background={background}
              onBackgroundChange={setBackground}
              format={format}
              onFormatChange={setFormat}
              showBackground={showBackground}
              hasOverrides={Object.keys(modeOverrides).length > 0}
              onResetOverrides={() => setModeOverrides({})}
            />

            <PresetList
              selectedIds={selectedIds}
              onChange={setSelectedIds}
              globalMode={globalMode}
              modeOverrides={modeOverrides}
              onModeOverride={handleModeOverride}
            />

            {selectedIds.size === 0 ? (
              <p className="mb-6 text-center text-gray-500 py-8">
                변환할 사이즈를 하나 이상 선택하세요.
              </p>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                  <p className="text-sm text-gray-600">
                    {images.length > 1 && activeImage && (
                      <span className="font-medium text-gray-900">
                        {activeImage.file.name}{' '}
                      </span>
                    )}
                    {isProcessing
                      ? `변환 중... ${Math.round(progress * 100)}%`
                      : `미리보기 ${resultCount}개`}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {resultCount > 0 && !isProcessing && (
                      <button
                        type="button"
                        onClick={handleDownloadActive}
                        className="btn-secondary text-sm"
                      >
                        {images.length > 1 ? '이 이미지만 zip' : 'zip 내려받기'}
                      </button>
                    )}
                    {images.length > 1 && (
                      <button
                        type="button"
                        onClick={handleExportAll}
                        disabled={isExporting}
                        className="btn-primary text-sm"
                      >
                        {isExporting
                          ? `만드는 중... ${Math.round(exportProgress * 100)}%`
                          : `전체 ${totalFiles}개 파일 zip`}
                      </button>
                    )}
                  </div>
                </div>

                <PreviewGrid
                  results={results}
                  globalMode={globalMode}
                  modeOverrides={modeOverrides}
                />
              </>
            )}
          </>
        )}

        <FaqSection items={imageResizeFaq} />
      </article>
    </>
  )
}

export default ImageResizePage
