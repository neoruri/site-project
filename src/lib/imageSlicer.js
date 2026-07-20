import {
  detectBackgroundColor,
  computeBlankRows,
  findBlankRuns,
  runsToCandidates,
  computeCutPoints,
  SLICE_DEFAULTS,
} from './sliceAlgorithm'
import { IMAGE_QUALITY } from './constants'

/**
 * 여백 분석은 가로를 줄여서 한다. 원본 그대로 읽으면 메모리를 많이 쓰는데,
 * 행이 여백인지 아닌지만 보면 되므로 가로 해상도는 크게 필요 없다.
 * 축소 시 보간이 적용돼 얇은 선도 흔적이 남기 때문에 놓치지 않는다.
 */
const ANALYSIS_WIDTH = 240

/**
 * 이미지를 분석해 자를 후보 지점과 기본 자를 지점을 계산한다.
 *
 * @param {HTMLImageElement} img
 * @returns {{bg:object, candidates:number[], cuts:number[], forced:number[]}}
 */
export function analyzeImageForSlicing(img, options = {}) {
  const {
    tolerance = SLICE_DEFAULTS.tolerance,
    minGapHeight = SLICE_DEFAULTS.minGapHeight,
    maxSliceHeight = SLICE_DEFAULTS.maxSliceHeight,
    minSliceHeight = SLICE_DEFAULTS.minSliceHeight,
  } = options

  const width = Math.min(img.width, ANALYSIS_WIDTH)
  const height = img.height

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, width, height)

  const { data } = ctx.getImageData(0, 0, width, height)

  const bg = detectBackgroundColor(data, width, height)
  const flags = computeBlankRows(data, width, height, bg, tolerance)
  const runs = findBlankRuns(flags, minGapHeight)
  const candidates = runsToCandidates(runs, height)
  const { cuts, forced } = computeCutPoints({
    candidates,
    imageHeight: height,
    maxSliceHeight,
    minSliceHeight,
  })

  return { bg, candidates, cuts, forced }
}

function canvasToBlob(canvas, format, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, format, quality))
}

function pad(n) {
  return String(n).padStart(2, '0')
}

/**
 * 조각 목록대로 이미지를 실제로 잘라 Blob을 만든다.
 *
 * @param {HTMLImageElement} img
 * @param {Array<{start:number, end:number, height:number}>} segments
 * @returns {Promise<Array>}
 */
export async function sliceImage(img, segments, options = {}) {
  const {
    format = 'image/jpeg',
    quality = IMAGE_QUALITY,
    baseName = 'detail',
    onProgress,
  } = options

  const ext = format === 'image/png' ? 'png' : 'jpg'
  const canvas = document.createElement('canvas')
  canvas.width = img.width
  const results = []

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]
    canvas.height = seg.height

    // 캔버스 높이를 바꾸면 컨텍스트 상태가 초기화되므로 매번 다시 잡는다
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, seg.height)

    // JPG는 투명을 지원하지 않는다. 흰색을 깔지 않으면 검게 나온다.
    if (format !== 'image/png') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, seg.height)
    }

    ctx.drawImage(
      img,
      0,
      seg.start,
      img.width,
      seg.height,
      0,
      0,
      img.width,
      seg.height
    )

    const blob = await canvasToBlob(canvas, format, quality)
    results.push({
      index: i,
      blob,
      url: URL.createObjectURL(blob),
      filename: `${baseName}_${pad(i + 1)}.${ext}`,
      width: img.width,
      height: seg.height,
      start: seg.start,
      end: seg.end,
    })

    onProgress?.(i + 1, segments.length)
  }

  return results
}

/** 파일명에서 확장자를 떼고 안전한 문자만 남긴다 */
export function toSafeBaseName(filename) {
  const base = (filename || 'detail').replace(/\.[^/.]+$/, '')
  return base.replace(/[^a-zA-Z0-9가-힣_-]/g, '_').slice(0, 40) || 'detail'
}
