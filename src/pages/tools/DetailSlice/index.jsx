import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import SEO from '../../../components/SEO'
import Breadcrumb from '../../../components/Breadcrumb'
import FaqSection from '../../../components/FaqSection'
import ImageUploader from '../../../components/ImageUploader'
import SliceSettings from './SliceSettings'
import SliceEditor from './SliceEditor'
import SliceList from './SliceList'
import { getImageInfo } from '../../../lib/imageProcessor'
import {
  analyzeImageForSlicing,
  sliceImage,
  toSafeBaseName,
} from '../../../lib/imageSlicer'
import {
  buildSegments,
  validateSegments,
  TOLERANCE_PRESETS,
  SLICE_DEFAULTS,
} from '../../../lib/sliceAlgorithm'
import { createZipFromResults, downloadBlob } from '../../../lib/zipDownload'
import { SLICE_MAX_FILE_SIZE_MB } from '../../../lib/constants'
import { detailSliceFaq } from '../../../data/faq'
import { tools } from '../../../config/site'

const toolMeta = tools.find((t) => t.id === 'detail-slice')

const INITIAL_SETTINGS = {
  sensitivity: 'normal',
  minGapHeight: SLICE_DEFAULTS.minGapHeight,
  maxSliceHeight: SLICE_DEFAULTS.maxSliceHeight,
  format: 'image/jpeg',
}

function DetailSlicePage() {
  const [currentImage, setCurrentImage] = useState(null)
  const [settings, setSettings] = useState(INITIAL_SETTINGS)
  const [cuts, setCuts] = useState([])
  const [candidates, setCandidates] = useState([])
  const [forced, setForced] = useState([])
  const [results, setResults] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [highlightIndex, setHighlightIndex] = useState(-1)
  const [reanalyzeToken, setReanalyzeToken] = useState(0)

  const scrollContainerRef = useRef(null)
  const resultsRef = useRef(null)
  const previewUrlRef = useRef(null)

  // 생성된 조각의 objectURL은 직접 해제해야 메모리가 샌다
  const clearResults = useCallback(() => {
    setResults((prev) => {
      prev?.forEach((r) => URL.revokeObjectURL(r.url))
      return null
    })
  }, [])

  useEffect(() => {
    resultsRef.current = results
  }, [results])

  useEffect(() => {
    return () => {
      resultsRef.current?.forEach((r) => URL.revokeObjectURL(r.url))
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  const handleUpload = useCallback(
    async (file) => {
      setError('')
      clearResults()
      setCuts([])
      setCandidates([])
      setForced([])
      setHighlightIndex(-1)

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
    },
    [clearResults]
  )

  // 자동 감지. 설정이 바뀌면 다시 돌린다.
  useEffect(() => {
    if (!currentImage) return

    let cancelled = false
    setIsAnalyzing(true)
    setError('')

    // 분석은 동기 작업이라 그대로 돌리면 로딩 표시가 그려지기 전에 화면이 멈춘다
    const timer = setTimeout(() => {
      try {
        const result = analyzeImageForSlicing(currentImage.element, {
          tolerance: TOLERANCE_PRESETS[settings.sensitivity],
          minGapHeight: settings.minGapHeight,
          maxSliceHeight: settings.maxSliceHeight,
        })
        if (cancelled) return
        setCandidates(result.candidates)
        setCuts(result.cuts)
        setForced(result.forced)
        clearResults()
      } catch (err) {
        if (!cancelled) setError(err.message || '이미지 분석에 실패했습니다.')
      } finally {
        if (!cancelled) setIsAnalyzing(false)
      }
    }, 30)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [
    currentImage,
    settings.sensitivity,
    settings.minGapHeight,
    settings.maxSliceHeight,
    reanalyzeToken,
    clearResults,
  ])

  const segments = useMemo(() => {
    if (!currentImage) return []
    return validateSegments(
      buildSegments(cuts, currentImage.height),
      settings.maxSliceHeight
    )
  }, [cuts, currentImage, settings.maxSliceHeight])

  const handleCutsChange = useCallback(
    (nextCuts) => {
      setCuts(nextCuts)
      clearResults()
    },
    [clearResults]
  )

  const handleGenerate = async () => {
    if (!currentImage || segments.length === 0) return

    clearResults()
    setIsGenerating(true)
    setProgress(0)
    setError('')

    try {
      const generated = await sliceImage(currentImage.element, segments, {
        format: settings.format,
        baseName: toSafeBaseName(currentImage.file.name),
        onProgress: (done, total) => setProgress(done / total),
      })
      setResults(generated)
    } catch (err) {
      setError(
        err.message ||
          '이미지 생성에 실패했습니다. 조각 최대 높이를 줄여서 다시 시도해 보세요.'
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownloadZip = async () => {
    if (!results?.length) return
    try {
      const zipBlob = await createZipFromResults(results)
      downloadBlob(zipBlob, `${toSafeBaseName(currentImage.file.name)}.zip`)
    } catch (err) {
      setError(err.message || 'zip 생성에 실패했습니다.')
    }
  }

  const scrollToSegment = (index) => {
    setHighlightIndex(index)
    const el = scrollContainerRef.current
    const seg = segments[index]
    if (!el || !seg || !currentImage) return
    const target = (seg.start / currentImage.height) * el.scrollHeight
    el.scrollTo({ top: Math.max(0, target - 40), behavior: 'smooth' })
  }

  const tooTallCount = segments.filter((s) => s.tooTall).length

  return (
    <>
      <SEO path={toolMeta.path} />

      <article className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        <Breadcrumb items={[{ label: toolMeta.title, path: toolMeta.path }]} />

        <header className="mb-8">
          <h1 className="text-2xl md:text-4xl font-bold mb-2">
            상세페이지 자동 분할
          </h1>
          <p className="text-gray-600 leading-relaxed">
            긴 상세페이지 이미지를 섹션 사이 여백에서 자동으로 찾아 잘라줍니다.
            <br className="hidden md:block" />
            자를 위치를 직접 옮길 수 있어 디자인이 중간에 잘리지 않습니다.
            이미지는 서버로 전송되지 않고 브라우저에서만 처리됩니다.
          </p>
        </header>

        <ImageUploader
          onUpload={handleUpload}
          currentImage={currentImage}
          maxSizeMB={SLICE_MAX_FILE_SIZE_MB}
          hint={`세로로 긴 상세페이지 이미지 · 최대 ${SLICE_MAX_FILE_SIZE_MB}MB`}
        />

        {error && (
          <div
            role="alert"
            className="mb-6 bg-red-50 border border-red-200 rounded p-3 text-red-700 text-sm"
          >
            {error}
          </div>
        )}

        {currentImage && (
          <>
            <SliceSettings
              settings={settings}
              onChange={setSettings}
              onReanalyze={() => setReanalyzeToken((n) => n + 1)}
            />

            {isAnalyzing ? (
              <div className="py-16 text-center text-gray-600">
                <div className="inline-flex items-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5 text-brand"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  여백을 찾는 중...
                </div>
              </div>
            ) : (
              <>
                <div className="grid gap-4 lg:grid-cols-[1fr_320px] mb-6">
                  <SliceEditor
                    image={currentImage}
                    cuts={cuts}
                    candidates={candidates}
                    forced={forced}
                    segments={segments}
                    onCutsChange={handleCutsChange}
                    scrollContainerRef={scrollContainerRef}
                    highlightIndex={highlightIndex}
                  />
                  <SliceList
                    segments={segments}
                    results={results}
                    onSelect={scrollToSegment}
                    highlightIndex={highlightIndex}
                  />
                </div>

                {tooTallCount > 0 && (
                  <p className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-3">
                    높이 제한을 넘는 조각이 {tooTallCount}개 있습니다. 해당
                    구간에 선을 추가해 주세요.
                  </p>
                )}

                <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={isGenerating || segments.length === 0}
                    className="btn-primary"
                  >
                    {isGenerating
                      ? `만드는 중... ${Math.round(progress * 100)}%`
                      : `${segments.length}개 조각 만들기`}
                  </button>

                  {results?.length > 0 && (
                    <button
                      type="button"
                      onClick={handleDownloadZip}
                      className="btn-secondary"
                    >
                      전체 zip 내려받기
                    </button>
                  )}

                  {results?.length > 0 && !isGenerating && (
                    <span className="text-sm text-gray-500">
                      {results.length}개 조각 준비 완료
                    </span>
                  )}
                </div>
              </>
            )}
          </>
        )}

        {!currentImage && (
          <section className="mt-12 bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold mb-4">이렇게 동작합니다</h2>
            <ol className="space-y-3 text-sm text-gray-700 leading-relaxed list-decimal list-inside">
              <li>
                이미지를 위에서 아래로 훑어 <strong>섹션 사이의 여백</strong>을
                찾습니다. 흰색뿐 아니라 회색·검정 등 배경색을 자동으로
                인식합니다.
              </li>
              <li>
                찾은 여백 중에서 조각 수가 가장 적어지도록 자를 위치를 고릅니다.
                덕분에 디자인 중간이 잘리지 않습니다.
              </li>
              <li>
                자를 위치가 마음에 들지 않으면 선을 끌어서 옮기거나, 이미지를
                눌러 새 선을 추가할 수 있습니다.
              </li>
              <li>
                조각을 만들어 낱장으로 받거나 zip으로 한 번에 받습니다. 파일 이름에
                순서가 붙어 있어 그대로 올리면 됩니다.
              </li>
            </ol>
          </section>
        )}

        <FaqSection items={detailSliceFaq} />
      </article>
    </>
  )
}

export default DetailSlicePage
