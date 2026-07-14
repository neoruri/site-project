import {
  IMAGE_QUALITY,
  OUTPUT_FORMAT,
  OUTPUT_EXTENSION,
  DEFAULT_BG_COLOR,
} from './constants'

/**
 * File을 HTMLImageElement로 로드
 * @param {File} file
 * @returns {Promise<HTMLImageElement>}
 */
export function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => resolve(img)
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('이미지를 불러올 수 없습니다.'))
    }
    img.src = url
  })
}

/**
 * 이미지를 지정된 사이즈로 리사이즈 후 Canvas 반환
 * @param {HTMLImageElement} img
 * @param {number} targetWidth
 * @param {number} targetHeight
 * @param {'fill'|'fit'} mode
 * @param {string} bgColor
 * @returns {HTMLCanvasElement}
 */
export function resizeImage(
  img,
  targetWidth,
  targetHeight,
  mode = 'fill',
  bgColor = DEFAULT_BG_COLOR
) {
  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight
  const ctx = canvas.getContext('2d')

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  if (mode === 'fit') {
    ctx.fillStyle = bgColor
    ctx.fillRect(0, 0, targetWidth, targetHeight)

    const scale = Math.min(targetWidth / img.width, targetHeight / img.height)
    const scaledW = img.width * scale
    const scaledH = img.height * scale
    const dx = (targetWidth - scaledW) / 2
    const dy = (targetHeight - scaledH) / 2

    ctx.drawImage(img, 0, 0, img.width, img.height, dx, dy, scaledW, scaledH)
  } else {
    const scale = Math.max(targetWidth / img.width, targetHeight / img.height)
    const scaledW = img.width * scale
    const scaledH = img.height * scale
    const dx = (targetWidth - scaledW) / 2
    const dy = (targetHeight - scaledH) / 2

    ctx.drawImage(img, 0, 0, img.width, img.height, dx, dy, scaledW, scaledH)
  }

  return canvas
}

/**
 * Canvas를 Blob으로 변환
 */
export function canvasToBlob(canvas, format = OUTPUT_FORMAT, quality = IMAGE_QUALITY) {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, format, quality)
  })
}

/**
 * 특정 프리셋에 대한 이미지 처리
 * @returns {Promise<{blob: Blob, dataUrl: string, filename: string}>}
 */
export async function processImageForPreset(img, preset, mode, originalName) {
  const canvas = resizeImage(img, preset.width, preset.height, mode)
  const blob = await canvasToBlob(canvas)
  const dataUrl = canvas.toDataURL(OUTPUT_FORMAT, IMAGE_QUALITY)
  const filename = generateFilename(originalName, preset)
  return { blob, dataUrl, filename }
}

/**
 * 파일명 규칙: {원본이름}_{presetId}_{width}x{height}.jpg
 */
export function generateFilename(originalName, preset) {
  const base = (originalName || 'image').replace(/\.[^/.]+$/, '')
  const safeBase = base.replace(/[^a-zA-Z0-9가-힣_-]/g, '_').slice(0, 40)
  return `${safeBase}_${preset.id}_${preset.width}x${preset.height}.${OUTPUT_EXTENSION}`
}

/**
 * 파일에서 이미지 정보 (크기 + Image 엘리먼트)
 */
export async function getImageInfo(file) {
  const img = await loadImage(file)
  return {
    width: img.width,
    height: img.height,
    element: img,
  }
}
