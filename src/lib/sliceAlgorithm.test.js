import { describe, it, expect } from 'vitest'
import {
  detectBackgroundColor,
  getUniformRowColor,
  isRowBlank,
  computeBlankRows,
  findBlankRuns,
  runsToCandidates,
  computeCutPoints,
  buildSegments,
  addCutPoint,
  moveCutPoint,
  removeCutPoint,
  validateSegments,
} from './sliceAlgorithm'

const WHITE = [255, 255, 255]
const CONTENT = [30, 40, 60]
const GRAY = [128, 128, 128]

/** 실제 디자인처럼 픽셀이 제각각인 내용 행 */
const NOISY = 'noisy'

/**
 * 테스트용 이미지 생성기.
 * rows[y]가 [r,g,b] 면 균일한 행, NOISY 면 픽셀마다 색이 다른 내용 행.
 */
function makeImage(rows, width = 8) {
  const height = rows.length
  const data = new Uint8ClampedArray(width * height * 4)

  for (let y = 0; y < height; y++) {
    const spec = rows[y]
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4
      if (spec === NOISY) {
        // x마다 크게 흔들리는 값 → 균일하지 않은 행
        data[i] = (x * 53 + y * 17) % 256
        data[i + 1] = (x * 97 + y * 31) % 256
        data[i + 2] = (x * 29 + y * 71) % 256
        data[i + 3] = 255
      } else {
        const [r, g, b, a = 255] = spec
        data[i] = r
        data[i + 1] = g
        data[i + 2] = b
        data[i + 3] = a
      }
    }
  }

  return { data, width, height }
}

describe('detectBackgroundColor', () => {
  it('흰 배경을 찾아낸다', () => {
    const rows = Array.from({ length: 20 }, (_, y) =>
      y >= 8 && y < 12 ? CONTENT : WHITE
    )
    const { data, width, height } = makeImage(rows)
    expect(detectBackgroundColor(data, width, height)).toEqual({
      r: 255,
      g: 255,
      b: 255,
    })
  })

  it('회색 배경도 찾아낸다 (흰색 전용이 아니다)', () => {
    const rows = Array.from({ length: 20 }, (_, y) =>
      y >= 8 && y < 12 ? CONTENT : GRAY
    )
    const { data, width, height } = makeImage(rows)
    expect(detectBackgroundColor(data, width, height)).toEqual({
      r: 128,
      g: 128,
      b: 128,
    })
  })

  it('빈 이미지에서는 흰색을 기본값으로 반환한다', () => {
    expect(detectBackgroundColor(new Uint8ClampedArray(0), 0, 0)).toEqual({
      r: 255,
      g: 255,
      b: 255,
    })
  })

  it('내용이 여백보다 많아도 여백 색을 찾아낸다', () => {
    // 내용 300행 vs 여백 100행. 가장자리만 훑으면 내용 색으로 착각하는 경우
    const rows = Array.from({ length: 400 }, (_, y) => {
      const inGap = (y >= 100 && y < 150) || (y >= 250 && y < 300)
      return inGap ? WHITE : NOISY
    })
    const { data, width, height } = makeImage(rows)
    expect(detectBackgroundColor(data, width, height)).toEqual({
      r: 255,
      g: 255,
      b: 255,
    })
  })

  it('균일한 행이 하나도 없으면 가장자리 샘플링으로 넘어간다', () => {
    const rows = Array.from({ length: 30 }, () => NOISY)
    const { data, width, height } = makeImage(rows)
    const bg = detectBackgroundColor(data, width, height)
    expect(bg).toHaveProperty('r')
    expect(bg.r).toBeGreaterThanOrEqual(0)
    expect(bg.r).toBeLessThanOrEqual(255)
  })
})

describe('getUniformRowColor', () => {
  it('균일한 행은 그 색을 반환한다', () => {
    const { data, width } = makeImage([GRAY])
    expect(getUniformRowColor(data, width, 0)).toEqual({
      r: 128,
      g: 128,
      b: 128,
    })
  })

  it('내용이 있는 행은 null을 반환한다', () => {
    const { data, width } = makeImage([NOISY])
    expect(getUniformRowColor(data, width, 0)).toBeNull()
  })

  it('전부 투명한 행은 흰색으로 본다', () => {
    const { data, width } = makeImage([[0, 0, 0, 0]])
    expect(getUniformRowColor(data, width, 0)).toEqual({
      r: 255,
      g: 255,
      b: 255,
    })
  })
})

describe('isRowBlank', () => {
  const bg = { r: 255, g: 255, b: 255 }

  it('배경색과 같은 행은 여백이다', () => {
    const { data, width } = makeImage([WHITE])
    expect(isRowBlank(data, width, 0, bg, 14)).toBe(true)
  })

  it('내용이 있는 행은 여백이 아니다', () => {
    const { data, width } = makeImage([CONTENT])
    expect(isRowBlank(data, width, 0, bg, 14)).toBe(false)
  })

  it('허용 오차 안의 미세한 차이는 여백으로 본다', () => {
    const { data, width } = makeImage([[250, 250, 250]])
    expect(isRowBlank(data, width, 0, bg, 14)).toBe(true)
    expect(isRowBlank(data, width, 0, bg, 2)).toBe(false)
  })

  it('투명 픽셀은 여백으로 본다', () => {
    const { data, width } = makeImage([[0, 0, 0, 0]])
    expect(isRowBlank(data, width, 0, bg, 14)).toBe(true)
  })

  it('행 중 한 픽셀만 달라도 여백이 아니다', () => {
    const width = 4
    const data = new Uint8ClampedArray(width * 4)
    for (let x = 0; x < width; x++) {
      const i = x * 4
      data[i] = data[i + 1] = data[i + 2] = 255
      data[i + 3] = 255
    }
    data[8] = 0 // 세 번째 픽셀의 R만 검정
    expect(isRowBlank(data, width, 0, bg, 14)).toBe(false)
  })
})

describe('computeBlankRows + findBlankRuns', () => {
  it('내용 사이의 여백 구간을 찾는다', () => {
    // 0-9 내용, 10-39 여백, 40-49 내용
    const rows = Array.from({ length: 50 }, (_, y) =>
      y >= 10 && y < 40 ? WHITE : NOISY
    )
    const { data, width, height } = makeImage(rows)
    const bg = { r: 255, g: 255, b: 255 }
    const flags = computeBlankRows(data, width, height, bg, 14)
    const runs = findBlankRuns(flags, 24)

    expect(runs).toEqual([{ start: 10, end: 40 }])
  })

  it('minGapHeight보다 짧은 여백은 무시한다', () => {
    const rows = Array.from({ length: 50 }, (_, y) =>
      y >= 10 && y < 20 ? WHITE : NOISY
    )
    const { data, width, height } = makeImage(rows)
    const bg = { r: 255, g: 255, b: 255 }
    const flags = computeBlankRows(data, width, height, bg, 14)

    expect(findBlankRuns(flags, 24)).toEqual([])
    expect(findBlankRuns(flags, 10)).toEqual([{ start: 10, end: 20 }])
  })

  it('이미지 끝까지 이어지는 여백도 잡는다', () => {
    const flags = new Uint8Array([0, 0, 1, 1, 1, 1])
    expect(findBlankRuns(flags, 3)).toEqual([{ start: 2, end: 6 }])
  })

  it('여백이 없으면 빈 배열', () => {
    expect(findBlankRuns(new Uint8Array([0, 0, 0]), 2)).toEqual([])
  })
})

describe('runsToCandidates', () => {
  it('여백 구간의 중앙을 후보로 삼는다', () => {
    expect(runsToCandidates([{ start: 10, end: 40 }], 100)).toEqual([25])
  })

  it('이미지 맨 위/맨 아래에 붙은 여백은 경계가 아니다', () => {
    const runs = [
      { start: 0, end: 20 }, // 위쪽 여백 → 중앙 10, 유효
      { start: 80, end: 100 }, // 아래쪽 여백 → 중앙 90, 유효
    ]
    expect(runsToCandidates(runs, 100)).toEqual([10, 90])
  })

  it('0과 imageHeight는 제외한다', () => {
    expect(runsToCandidates([{ start: 0, end: 0 }], 100)).toEqual([])
    expect(runsToCandidates([{ start: 100, end: 100 }], 100)).toEqual([])
  })
})

describe('computeCutPoints', () => {
  it('상한 안에서 가장 멀리 있는 여백을 골라 조각 수를 최소화한다', () => {
    const { cuts, forced } = computeCutPoints({
      candidates: [1000, 2500, 4800, 6000, 7200, 9500, 11000],
      imageHeight: 12000,
      maxSliceHeight: 5000,
      minSliceHeight: 200,
    })
    expect(cuts).toEqual([4800, 9500])
    expect(forced).toEqual([])
  })

  it('상한보다 짧은 이미지는 자르지 않는다', () => {
    const { cuts } = computeCutPoints({
      candidates: [1500],
      imageHeight: 3000,
      maxSliceHeight: 5000,
    })
    expect(cuts).toEqual([])
  })

  it('여백이 하나도 없으면 상한 지점에서 강제로 자른다', () => {
    const { cuts, forced } = computeCutPoints({
      candidates: [],
      imageHeight: 12000,
      maxSliceHeight: 5000,
    })
    expect(cuts).toEqual([5000, 10000])
    expect(forced).toEqual([5000, 10000])
  })

  it('상한을 넘는 위치의 여백은 쓰지 않는다', () => {
    const { cuts, forced } = computeCutPoints({
      candidates: [6000], // 5000 상한 밖
      imageHeight: 9000,
      maxSliceHeight: 5000,
    })
    expect(cuts).toEqual([5000])
    expect(forced).toEqual([5000])
  })

  it('모든 조각이 상한 이하가 된다', () => {
    const { cuts } = computeCutPoints({
      candidates: [300, 900, 4900, 5200, 9000],
      imageHeight: 14000,
      maxSliceHeight: 5000,
    })
    const segments = buildSegments(cuts, 14000)
    for (const seg of segments) {
      expect(seg.height).toBeLessThanOrEqual(5000)
    }
  })

  it('마지막 조각이 너무 얇으면 직전 조각에 합친다', () => {
    const { cuts } = computeCutPoints({
      candidates: [4000, 5900],
      imageHeight: 6000,
      maxSliceHeight: 5000,
      minSliceHeight: 200,
    })
    // 4000에서 자르면 남는 게 2000이라 그대로 두 조각
    expect(cuts).toEqual([4000])
    const segments = buildSegments(cuts, 6000)
    expect(segments).toHaveLength(2)
    expect(segments[1].height).toBe(2000)
  })

  it('상한에서 자르면 꼬리가 너무 짧아질 때는 반으로 나눈다', () => {
    const { cuts, forced } = computeCutPoints({
      candidates: [],
      imageHeight: 5100,
      maxSliceHeight: 5000,
      minSliceHeight: 300,
    })
    // 5000에서 자르면 꼬리가 100px밖에 안 된다. 2550/2550으로 나누는 편이 낫다.
    expect(cuts).toEqual([2550])
    expect(forced).toEqual([2550])
    for (const seg of buildSegments(cuts, 5100)) {
      expect(seg.height).toBeGreaterThanOrEqual(300)
      expect(seg.height).toBeLessThanOrEqual(5000)
    }
  })

  it('꼬리가 너무 짧아지는 여백은 건너뛰고 그 앞의 여백을 쓴다', () => {
    const { cuts } = computeCutPoints({
      candidates: [1800, 1980], // 1980에서 자르면 꼬리가 20px
      imageHeight: 2000,
      maxSliceHeight: 1900,
      minSliceHeight: 200,
    })
    expect(cuts).toEqual([1800])
  })

  it('여백이 촘촘한 긴 이미지에서도 자투리 조각이 생기지 않는다', () => {
    // 1000px 간격 여백, 마지막 여백은 이미지 끝에 가깝다
    const candidates = [
      960, 1960, 2960, 3960, 4960, 5960, 6960, 7960, 8960, 9960, 10960, 11950,
    ]
    const { cuts } = computeCutPoints({
      candidates,
      imageHeight: 12000,
      maxSliceHeight: 2000,
      minSliceHeight: 200,
    })

    expect(cuts).toEqual([1960, 3960, 5960, 7960, 9960, 10960])

    const segments = buildSegments(cuts, 12000)
    expect(segments.reduce((sum, s) => sum + s.height, 0)).toBe(12000)
    for (const seg of segments) {
      expect(seg.height).toBeGreaterThanOrEqual(200)
      expect(seg.height).toBeLessThanOrEqual(2000)
    }
  })

  it('어떤 설정에서도 모든 조각이 최소 높이 이상이다', () => {
    const heights = [5100, 7000, 9999, 12345, 20000]
    const maxes = [1000, 2000, 3000, 5000]

    for (const imageHeight of heights) {
      for (const maxSliceHeight of maxes) {
        const candidates = []
        for (let y = 700; y < imageHeight; y += 700) candidates.push(y)

        const { cuts } = computeCutPoints({
          candidates,
          imageHeight,
          maxSliceHeight,
          minSliceHeight: 200,
        })
        const segments = buildSegments(cuts, imageHeight)

        expect(segments.reduce((sum, s) => sum + s.height, 0)).toBe(imageHeight)
        for (const seg of segments) {
          expect(seg.height).toBeLessThanOrEqual(maxSliceHeight)
          expect(seg.height).toBeGreaterThanOrEqual(200)
        }
      }
    }
  })

  it('높이가 0이면 빈 결과', () => {
    expect(computeCutPoints({ candidates: [], imageHeight: 0 })).toEqual({
      cuts: [],
      forced: [],
    })
  })
})

describe('buildSegments', () => {
  it('자를 지점을 조각 목록으로 바꾼다', () => {
    expect(buildSegments([1000, 2500], 4000)).toEqual([
      { index: 0, start: 0, end: 1000, height: 1000 },
      { index: 1, start: 1000, end: 2500, height: 1500 },
      { index: 2, start: 2500, end: 4000, height: 1500 },
    ])
  })

  it('자를 지점이 없으면 조각 하나', () => {
    expect(buildSegments([], 3000)).toEqual([
      { index: 0, start: 0, end: 3000, height: 3000 },
    ])
  })

  it('정렬되지 않은 입력도 처리한다', () => {
    const segments = buildSegments([2500, 1000], 4000)
    expect(segments.map((s) => s.start)).toEqual([0, 1000, 2500])
  })

  it('중복된 지점은 빈 조각을 만들지 않는다', () => {
    const segments = buildSegments([1000, 1000], 3000)
    expect(segments).toHaveLength(2)
  })
})

describe('addCutPoint', () => {
  it('새 지점을 정렬된 위치에 넣는다', () => {
    expect(addCutPoint([1000, 3000], 2000, 5000)).toEqual([1000, 2000, 3000])
  })

  it('이미지 밖의 지점은 무시한다', () => {
    expect(addCutPoint([1000], 0, 5000)).toEqual([1000])
    expect(addCutPoint([1000], 5000, 5000)).toEqual([1000])
    expect(addCutPoint([1000], -10, 5000)).toEqual([1000])
  })

  it('기존 지점과 너무 가까우면 추가하지 않는다', () => {
    expect(addCutPoint([1000], 1010, 5000, 20)).toEqual([1000])
    expect(addCutPoint([1000], 1030, 5000, 20)).toEqual([1000, 1030])
  })
})

describe('moveCutPoint', () => {
  it('지점을 옮긴다', () => {
    expect(moveCutPoint([1000, 3000], 0, 1500, 5000)).toEqual([1500, 3000])
  })

  it('다음 지점을 넘어가지 못한다', () => {
    expect(moveCutPoint([1000, 3000], 0, 4000, 5000, 20)).toEqual([2980, 3000])
  })

  it('이전 지점보다 앞으로 가지 못한다', () => {
    expect(moveCutPoint([1000, 3000], 1, 500, 5000, 20)).toEqual([1000, 1020])
  })

  it('이미지 경계를 넘지 않는다', () => {
    expect(moveCutPoint([1000], 0, 9999, 5000, 20)).toEqual([4980])
    expect(moveCutPoint([1000], 0, -50, 5000, 20)).toEqual([20])
  })

  it('잘못된 인덱스는 원본을 그대로 반환한다', () => {
    expect(moveCutPoint([1000], 5, 2000, 5000)).toEqual([1000])
    expect(moveCutPoint([1000], -1, 2000, 5000)).toEqual([1000])
  })
})

describe('removeCutPoint', () => {
  it('지정한 지점을 제거한다', () => {
    expect(removeCutPoint([1000, 2000, 3000], 1)).toEqual([1000, 3000])
  })

  it('잘못된 인덱스는 원본을 그대로 반환한다', () => {
    expect(removeCutPoint([1000], 3)).toEqual([1000])
  })
})

describe('validateSegments', () => {
  it('상한을 넘는 조각에 표시한다', () => {
    const segments = buildSegments([6000], 9000)
    const validated = validateSegments(segments, 5000)
    expect(validated[0].tooTall).toBe(true)
    expect(validated[1].tooTall).toBe(false)
  })
})

describe('전체 흐름 통합', () => {
  it('섹션이 나뉜 상세페이지를 섹션 경계에서 자른다', () => {
    // 섹션 3개: 0-99 내용, 100-149 여백, 150-249 내용, 250-299 여백, 300-399 내용
    const rows = Array.from({ length: 400 }, (_, y) => {
      const inGap = (y >= 100 && y < 150) || (y >= 250 && y < 300)
      return inGap ? WHITE : NOISY
    })
    const { data, width, height } = makeImage(rows)

    const bg = detectBackgroundColor(data, width, height)
    const flags = computeBlankRows(data, width, height, bg, 14)
    const runs = findBlankRuns(flags, 24)
    const candidates = runsToCandidates(runs, height)

    expect(candidates).toEqual([125, 275])

    const { cuts } = computeCutPoints({
      candidates,
      imageHeight: height,
      maxSliceHeight: 200,
      minSliceHeight: 50,
    })
    const segments = buildSegments(cuts, height)

    // 모든 조각이 상한 이하이고, 경계는 여백 안에 있다
    for (const seg of segments) {
      expect(seg.height).toBeLessThanOrEqual(200)
    }
    for (const cut of cuts) {
      expect(flags[cut]).toBe(1)
    }
  })
})
