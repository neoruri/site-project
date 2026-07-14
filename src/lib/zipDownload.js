import JSZip from 'jszip'

/**
 * 결과 배열을 zip으로 압축
 * @param {Array<{blob: Blob, filename: string}>} results
 * @returns {Promise<Blob>}
 */
export async function createZipFromResults(results) {
  const zip = new JSZip()
  for (const result of results) {
    zip.file(result.filename, result.blob)
  }
  return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } })
}

/**
 * Blob을 브라우저에서 다운로드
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
