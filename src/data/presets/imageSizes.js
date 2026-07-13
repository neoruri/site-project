// 이미지 사이즈 프리셋 데이터
// 새로운 사이즈 추가: 이 배열에 객체 하나 추가하면 UI에 자동 반영

export const imageSizePresets = [
  {
    id: 'smartstore-main',
    channel: '네이버 스마트스토어',
    label: '대표 이미지',
    width: 1000,
    height: 1000,
    aspectRatio: '1:1',
    defaultMode: 'fill',
    category: 'openmarket',
  },
  {
    id: 'smartstore-detail',
    channel: '네이버 스마트스토어',
    label: '상세페이지',
    width: 860,
    height: 860,
    aspectRatio: '1:1',
    defaultMode: 'fill',
    category: 'openmarket',
  },
  {
    id: 'coupang-main',
    channel: '쿠팡',
    label: '대표 이미지',
    width: 1000,
    height: 1000,
    aspectRatio: '1:1',
    defaultMode: 'fill',
    category: 'openmarket',
  },
  {
    id: 'instagram-square',
    channel: '인스타그램',
    label: '정사각 게시물',
    width: 1080,
    height: 1080,
    aspectRatio: '1:1',
    defaultMode: 'fill',
    category: 'sns',
  },
  {
    id: 'instagram-portrait',
    channel: '인스타그램',
    label: '세로 4:5',
    width: 1080,
    height: 1350,
    aspectRatio: '4:5',
    defaultMode: 'fill',
    category: 'sns',
  },
  {
    id: 'instagram-story',
    channel: '인스타그램',
    label: '스토리',
    width: 1080,
    height: 1920,
    aspectRatio: '9:16',
    defaultMode: 'fill',
    category: 'sns',
  },
  {
    id: 'facebook-ad',
    channel: '페이스북',
    label: '광고 이미지',
    width: 1200,
    height: 630,
    aspectRatio: '1.91:1',
    defaultMode: 'fill',
    category: 'sns',
  },
  {
    id: 'kakao-profile',
    channel: '카카오채널',
    label: '프로필',
    width: 640,
    height: 640,
    aspectRatio: '1:1',
    defaultMode: 'fill',
    category: 'messenger',
  },
  {
    id: 'kakao-banner',
    channel: '카카오채널',
    label: '배너',
    width: 640,
    height: 320,
    aspectRatio: '2:1',
    defaultMode: 'fill',
    category: 'messenger',
  },
  {
    id: 'naverblog-main',
    channel: '네이버블로그',
    label: '대표 이미지',
    width: 600,
    height: 600,
    aspectRatio: '1:1',
    defaultMode: 'fill',
    category: 'blog',
  },
]

export const presetCategories = {
  openmarket: '오픈마켓',
  sns: 'SNS',
  messenger: '메신저',
  blog: '블로그',
}

// 그룹화 헬퍼
export function groupPresetsByChannel() {
  const grouped = {}
  imageSizePresets.forEach((p) => {
    if (!grouped[p.channel]) grouped[p.channel] = []
    grouped[p.channel].push(p)
  })
  return grouped
}
