/**
 * 상세페이지 슬라이싱 핵심 알고리즘 (순수 함수)
 *
 * 캔버스/DOM에 의존하지 않는다. 픽셀 배열과 숫자만 다루므로
 * 단위 테스트가 가능하고, 캔버스 연동은 imageSlicer.js가 담당한다.
 */

export const SLICE_DEFAULTS = {
  tolerance: 14, // 배경색과 얼마나 달라야 "내용"으로 볼지 (0~255)
  minGapHeight: 24, // 이 높이 이상 연속된 여백만 섹션 경계로 인정
  maxSliceHeight: 5000, // 스마트스토어 권장 상한
  minSliceHeight: 200, // 이보다 작은 조각은 만들지 않는다
}

export const TOLERANCE_PRESETS = {
  strict: 6,
  normal: 14,
  loose: 28,
}

const UNIFORM_ROW_TOLERANCE = 8

/** 색상 누적용 버킷에 값을 더한다 (5비트 양자화로 비슷한 색을 묶는다) */
function addToBuckets(buckets, r, g, b) {
  const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3)
  let bucket = buckets.get(key)
  if (!bucket) {
    bucket = { count: 0, r: 0, g: 0, b: 0 }
    buckets.set(key, bucket)
  }
  bucket.count++
  bucket.r += r
  bucket.g += g
  bucket.b += b
}

function dominantColor(buckets) {
  let best = null
  for (const bucket of buckets.values()) {
    if (!best || bucket.count > best.count) best = bucket
  }
  if (!best) return null
  return {
    r: Math.round(best.r / best.count),
    g: Math.round(best.g / best.count),
    b: Math.round(best.b / best.count),
  }
}

/**
 * 한 행이 단일 색으로 균일한지 검사하고, 균일하면 그 색을 반환한다.
 * 내용이 있는 행은 픽셀이 제각각이라 null이 나온다.
 *
 * @returns {{r:number,g:number,b:number}|null}
 */
export function getUniformRowColor(
  data,
  width,
  y,
  tolerance = UNIFORM_ROW_TOLERANCE
) {
  if (width <= 0) return null

  const step = Math.max(1, Math.floor(width / 64))
  let base = -1
  let r = 0
  let g = 0
  let b = 0
  let n = 0

  for (let x = 0; x < width; x += step) {
    const i = (y * width + x) * 4
    if (data[i + 3] < 10) continue // 투명 픽셀은 판정에서 뺀다

    if (base === -1) {
      base = i
    } else {
      if (Math.abs(data[i] - data[base]) > tolerance) return null
      if (Math.abs(data[i + 1] - data[base + 1]) > tolerance) return null
      if (Math.abs(data[i + 2] - data[base + 2]) > tolerance) return null
    }

    r += data[i]
    g += data[i + 1]
    b += data[i + 2]
    n++
  }

  if (n === 0) return { r: 255, g: 255, b: 255 } // 전부 투명한 행
  return { r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n) }
}

/** 가장자리 샘플링 (균일한 행이 하나도 없을 때의 폴백) */
function sampleEdgeColor(data, width, height) {
  const buckets = new Map()

  const sample = (x, y) => {
    const i = (y * width + x) * 4
    if (data[i + 3] < 10) return
    addToBuckets(buckets, data[i], data[i + 1], data[i + 2])
  }

  const yStep = Math.max(1, Math.floor(height / 200))
  for (let y = 0; y < height; y += yStep) {
    sample(0, y)
    sample(width - 1, y)
  }
  const xStep = Math.max(1, Math.floor(width / 100))
  for (let x = 0; x < width; x += xStep) {
    sample(x, 0)
    sample(x, height - 1)
  }

  return dominantColor(buckets) || { r: 255, g: 255, b: 255 }
}

/**
 * 배경(여백)색을 추정한다.
 *
 * 가장자리만 훑으면 이미지가 화면 전체를 채우는 디자인에서 내용 색을 배경으로
 * 착각한다. 대신 "균일한 행"만 모아서 가장 흔한 색을 고른다. 여백 행은 균일하고
 * 내용 행은 그렇지 않으므로, 사실상 여백의 색을 직접 집어내는 셈이다.
 *
 * 흰색만 여백으로 보지 않기 때문에 회색·검정 배경 디자인에서도 동작한다.
 *
 * @param {Uint8ClampedArray} data RGBA 픽셀 배열
 * @returns {{r:number,g:number,b:number}}
 */
export function detectBackgroundColor(data, width, height) {
  if (width <= 0 || height <= 0) return { r: 255, g: 255, b: 255 }

  const buckets = new Map()
  const yStep = Math.max(1, Math.floor(height / 2000))

  for (let y = 0; y < height; y += yStep) {
    const color = getUniformRowColor(data, width, y)
    if (!color) continue
    addToBuckets(buckets, color.r, color.g, color.b)
  }

  return dominantColor(buckets) || sampleEdgeColor(data, width, height)
}

/**
 * 한 행 전체가 배경색과 같은지 (= 여백인지) 판정
 */
export function isRowBlank(data, width, y, bg, tolerance) {
  let i = y * width * 4
  for (let x = 0; x < width; x++, i += 4) {
    if (data[i + 3] < 10) continue // 투명은 여백 취급
    if (Math.abs(data[i] - bg.r) > tolerance) return false
    if (Math.abs(data[i + 1] - bg.g) > tolerance) return false
    if (Math.abs(data[i + 2] - bg.b) > tolerance) return false
  }
  return true
}

/**
 * 전체 행에 대해 여백 여부를 계산
 * @returns {Uint8Array} 1 = 여백
 */
export function computeBlankRows(data, width, height, bg, tolerance) {
  const flags = new Uint8Array(height)
  for (let y = 0; y < height; y++) {
    flags[y] = isRowBlank(data, width, y, bg, tolerance) ? 1 : 0
  }
  return flags
}

/**
 * 연속된 여백 구간 중 minGapHeight 이상인 것만 반환
 * @returns {Array<{start:number, end:number}>} end는 미포함(exclusive)
 */
export function findBlankRuns(flags, minGapHeight) {
  const runs = []
  let start = -1

  for (let y = 0; y < flags.length; y++) {
    if (flags[y]) {
      if (start === -1) start = y
    } else if (start !== -1) {
      if (y - start >= minGapHeight) runs.push({ start, end: y })
      start = -1
    }
  }
  if (start !== -1 && flags.length - start >= minGapHeight) {
    runs.push({ start, end: flags.length })
  }

  return runs
}

/**
 * 여백 구간의 중앙을 자를 후보 지점으로 변환.
 * 이미지 맨 위/맨 아래에 붙은 여백은 경계가 아니므로 제외한다.
 */
export function runsToCandidates(runs, imageHeight) {
  return runs
    .map((run) => Math.floor((run.start + run.end) / 2))
    .filter((y) => y > 0 && y < imageHeight)
}

/**
 * 실제로 자를 지점을 결정한다.
 *
 * 전략: 조각 수를 최소화하면서 항상 여백에서 자른다.
 * maxSliceHeight 안에서 가장 멀리 있는 후보를 고르고,
 * 후보가 하나도 없으면 어쩔 수 없이 maxSliceHeight에서 강제로 자른다.
 *
 * @returns {{cuts:number[], forced:number[]}} forced = 여백이 아닌 곳에서 강제로 자른 지점
 */
export function computeCutPoints({
  candidates,
  imageHeight,
  maxSliceHeight = SLICE_DEFAULTS.maxSliceHeight,
  minSliceHeight = SLICE_DEFAULTS.minSliceHeight,
}) {
  const cuts = []
  const forced = []

  if (imageHeight <= 0) return { cuts, forced }

  const sorted = [...candidates].sort((a, b) => a - b)
  let pos = 0

  // 꼬리가 minSliceHeight보다 짧아지는 지점은 쓰지 않는다.
  // 그냥 잘라 놓고 나중에 합치려 하면, 합쳤을 때 상한을 넘는 경우 손쓸 수가 없어
  // 몇십 픽셀짜리 조각이 남는다. 애초에 그런 지점을 고르지 않는 편이 낫다.
  const leavesUsableTail = (y) => {
    const tail = imageHeight - y
    return tail === 0 || tail >= minSliceHeight
  }

  while (imageHeight - pos > maxSliceHeight) {
    const lower = pos + minSliceHeight
    const upper = pos + maxSliceHeight

    let picked = -1
    for (const c of sorted) {
      if (c > upper) break
      if (c >= lower && leavesUsableTail(c)) picked = c
    }

    if (picked === -1) {
      // 여백을 못 찾았다. 상한에서 그냥 자르면 꼬리가 너무 짧아지는 경우엔
      // 남은 부분을 반으로 나눠 양쪽 다 쓸만한 크기로 만든다.
      picked = leavesUsableTail(upper)
        ? upper
        : pos + Math.floor((imageHeight - pos) / 2)
      forced.push(picked)
    }

    cuts.push(picked)
    pos = picked
  }

  // 마지막 조각이 너무 얇으면 직전 조각에 합친다 (합쳐도 상한을 넘지 않을 때만)
  if (cuts.length > 0) {
    const lastCut = cuts[cuts.length - 1]
    if (imageHeight - lastCut < minSliceHeight) {
      const prev = cuts.length > 1 ? cuts[cuts.length - 2] : 0
      if (imageHeight - prev <= maxSliceHeight) {
        cuts.pop()
        const idx = forced.indexOf(lastCut)
        if (idx !== -1) forced.splice(idx, 1)
      }
    }
  }

  return { cuts, forced }
}

/**
 * 자를 지점 배열을 조각 목록으로 변환
 * @returns {Array<{index:number, start:number, end:number, height:number}>}
 */
export function buildSegments(cuts, imageHeight) {
  const bounds = [0, ...[...cuts].sort((a, b) => a - b), imageHeight]
  const segments = []

  for (let i = 0; i < bounds.length - 1; i++) {
    const start = bounds[i]
    const end = bounds[i + 1]
    if (end <= start) continue
    segments.push({
      index: segments.length,
      start,
      end,
      height: end - start,
    })
  }

  return segments
}

/**
 * 자를 지점 추가. 너무 가까운 위치의 중복 추가를 막는다.
 */
export function addCutPoint(cuts, y, imageHeight, minDistance = 20) {
  if (y <= 0 || y >= imageHeight) return cuts
  if (cuts.some((c) => Math.abs(c - y) < minDistance)) return cuts
  return [...cuts, Math.round(y)].sort((a, b) => a - b)
}

/**
 * 자를 지점 이동. 이웃한 지점을 넘어가지 못하게 막는다.
 */
export function moveCutPoint(cuts, index, y, imageHeight, minDistance = 20) {
  if (index < 0 || index >= cuts.length) return cuts

  const sorted = [...cuts].sort((a, b) => a - b)
  const lower = index > 0 ? sorted[index - 1] + minDistance : minDistance
  const upper =
    index < sorted.length - 1
      ? sorted[index + 1] - minDistance
      : imageHeight - minDistance

  if (lower > upper) return cuts

  sorted[index] = Math.round(Math.min(Math.max(y, lower), upper))
  return sorted
}

export function removeCutPoint(cuts, index) {
  if (index < 0 || index >= cuts.length) return cuts
  return cuts.filter((_, i) => i !== index)
}

/**
 * 조각별 경고 (업로드 규격 위반 여부)
 */
export function validateSegments(segments, maxSliceHeight) {
  return segments.map((seg) => ({
    ...seg,
    tooTall: seg.height > maxSliceHeight,
  }))
}
