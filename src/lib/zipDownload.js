import JSZip from 'jszip'

/**
 * 결과 목록을 zip으로 압축한다.
 * folder가 지정된 항목은 zip 안에서 해당 폴더에 들어간다.
 *
 * @param {Array<{blob: Blob, filename: string, folder?: string}>} results
 * @returns {Promise<Blob>}
 */
export async function createZipFromResults(results, onProgress) {
  const zip = new JSZip()

  for (const result of results) {
    if (result.folder) {
      zip.folder(result.folder).file(result.filename, result.blob)
    } else {
      zip.file(result.filename, result.blob)
    }
  }

  return zip.generateAsync(
    {
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    },
    onProgress ? (meta) => onProgress(meta.percent / 100) : undefined
  )
}

/**
 * Blob을 브라우저에서 내려받는다.
 */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 100)
}

/** zip 안에서 쓸 안전한 폴더명 */
export function toSafeFolderName(filename) {
  const base = (filename || 'image').replace(/\.[^/.]+$/, '')
  return base.replace(/[^a-zA-Z0-9가-힣_-]/g, '_').slice(0, 40) || 'image'
}
