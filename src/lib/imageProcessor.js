import { IMAGE_QUALITY, OUTPUT_FORMAT } from './constants'

/**
 * File을 HTMLImageElement로 로드
 * @param {File} file
 * @returns {Promise<HTMLImageElement>}
 */
export function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      // 디코딩이 끝나면 주소는 더 필요 없다. 안 풀면 파일이 메모리에 남는다.
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('이미지를 불러올 수 없습니다.'))
    }
    img.src = url
  })
}

/**
 * 이미지를 지정된 사이즈로 그린 캔버스를 반환한다.
 *
 * @param {'fill'|'fit'} mode fill = 중앙을 잘라 꽉 채움, fit = 비율 유지 후 여백
 * @param {string|null} background null이면 투명 (PNG에서만 의미가 있다)
 */
export function resizeImage(
  img,
  targetWidth,
  targetHeight,
  mode = 'fill',
  background = '#ffffff'
) {
  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight
  const ctx = canvas.getContext('2d')

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  if (background) {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, targetWidth, targetHeight)
  }

  // fit은 이미지가 다 들어가게(작은 배율), fill은 빈틈이 없게(큰 배율) 맞춘다
  const scale =
    mode === 'fit'
      ? Math.min(targetWidth / img.width, targetHeight / img.height)
      : Math.max(targetWidth / img.width, targetHeight / img.height)

  const scaledW = img.width * scale
  const scaledH = img.height * scale

  ctx.drawImage(
    img,
    0,
    0,
    img.width,
    img.height,
    (targetWidth - scaledW) / 2,
    (targetHeight - scaledH) / 2,
    scaledW,
    scaledH
  )

  return canvas
}

export function canvasToBlob(canvas, format = OUTPUT_FORMAT, quality = IMAGE_QUALITY) {
  return new Promise((resolve) => canvas.toBlob(resolve, format, quality))
}

export function extensionFor(format) {
  return format === 'image/png' ? 'png' : 'jpg'
}

/**
 * 파일명 규칙: {원본이름}_{presetId}_{width}x{height}.{확장자}
 */
export function generateFilename(originalName, preset, format = OUTPUT_FORMAT) {
  const base = (originalName || 'image').replace(/\.[^/.]+$/, '')
  const safeBase = base.replace(/[^a-zA-Z0-9가-힣_-]/g, '_').slice(0, 40) || 'image'
  return `${safeBase}_${preset.id}_${preset.width}x${preset.height}.${extensionFor(format)}`
}

/**
 * 프리셋 하나를 렌더링해 Blob과 파일명을 만든다.
 *
 * 미리보기 주소(objectURL)는 여기서 만들지 않는다. 내려받기용으로 대량 처리할 때는
 * 미리보기가 필요 없는데, 여기서 만들면 해제할 곳이 없어 그대로 샌다.
 * 미리보기가 필요한 쪽에서 Blob으로 직접 만들어 쓰고 직접 해제한다.
 *
 * @returns {Promise<{blob: Blob, filename: string}>}
 */
export async function renderPreset(img, preset, options = {}) {
  const {
    mode = 'fill',
    background = '#ffffff',
    format = OUTPUT_FORMAT,
    quality = IMAGE_QUALITY,
    originalName,
  } = options

  // JPG는 투명을 지원하지 않는다. 투명으로 두면 검게 나오므로 흰색을 깐다.
  const effectiveBg = format === 'image/png' ? background : background || '#ffffff'

  const canvas = resizeImage(
    img,
    preset.width,
    preset.height,
    mode,
    effectiveBg
  )
  const blob = await canvasToBlob(canvas, format, quality)

  return { blob, filename: generateFilename(originalName, preset, format) }
}

/**
 * 파일에서 이미지 정보 (크기 + Image 엘리먼트)
 */
export async function getImageInfo(file) {
  const img = await loadImage(file)
  return { width: img.width, height: img.height, element: img }
}
