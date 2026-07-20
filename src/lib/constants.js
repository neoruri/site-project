// 이미지 처리 상수

export const IMAGE_QUALITY = 0.85
export const MAX_FILE_SIZE_MB = 20
export const ACCEPTED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const ACCEPTED_EXTENSIONS_LABEL = 'JPG · PNG · WebP'
export const DEFAULT_BG_COLOR = '#ffffff'
export const OUTPUT_FORMAT = 'image/jpeg'
export const OUTPUT_EXTENSION = 'jpg'

// --- 상세페이지 슬라이싱 ---

export const SLICE_MAX_FILE_SIZE_MB = 50

export const SENSITIVITY_OPTIONS = [
  { id: 'strict', label: '엄격', hint: '거의 같은 색만 여백으로 인정' },
  { id: 'normal', label: '보통', hint: '대부분의 디자인에 적합' },
  { id: 'loose', label: '관대', hint: '옅은 무늬가 있어도 여백으로 인정' },
]

export const MAX_SLICE_HEIGHT_OPTIONS = [
  { value: 2000, label: '2000px' },
  { value: 3000, label: '3000px' },
  { value: 5000, label: '5000px', hint: '스마트스토어 권장' },
  { value: 10000, label: '10000px' },
]

export const OUTPUT_FORMAT_OPTIONS = [
  { value: 'image/jpeg', label: 'JPG', hint: '용량이 작다' },
  { value: 'image/png', label: 'PNG', hint: '글자가 선명하다' },
]

// Fit 모드에서 생기는 여백을 채울 색. null = 투명 (PNG에서만)
export const BACKGROUND_OPTIONS = [
  { id: 'white', label: '흰색', value: '#ffffff' },
  { id: 'black', label: '검정', value: '#000000' },
  { id: 'gray', label: '연회색', value: '#f5f5f5' },
  { id: 'transparent', label: '투명', value: null },
]
