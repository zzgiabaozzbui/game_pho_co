// Narrative copy follows the approved P02/P03 story map; historical details await P05.
export const STORY = {
  s1: {
    headline: 'Một ngày, ba lớp thời gian',
    lead: 'Một con phố Hà Nội cất giữ bao nhiêu thế kỷ?',
    instruction: 'Cuộn để bắt đầu ngày dạo phố',
    catDialogue: 'Một con phố Hà Nội cất giữ bao nhiêu thế kỷ?',
  },
  s2: {
    headline: 'Ba lớp thời gian',
    lead: 'Thăng Long cổ · Giao thoa Á–Âu · Hôm nay',
    instruction: 'Chạm một lớp để nhìn bản đồ theo thời gian',
  },
  s3: {
    headline: 'Lớp Thăng Long cổ',
    lead: 'Tín ngưỡng, thành quách, sự tôn nghiêm',
    instruction: 'Lật thẻ để đọc chuyện',
  },
  s4: {
    headline: 'Lớp giao thoa Á–Âu',
    lead: 'Các lớp nằm cạnh nhau trên cùng con phố',
    instruction: 'Kéo thanh so sánh xưa và nay',
  },
  s5: {
    headline: 'Đêm phố cổ',
    lead: 'Cả ba lớp cùng sống trong một đêm phố cổ hôm nay',
    instruction: 'Dạo phố và nhặt ba kỷ vật',
  },
  s6: {
    headline: 'Sổ tay ký ức',
    lead: 'Lần tới ra phố cổ, hãy nhìn xem mình đang đứng ở lớp thời gian nào.',
    instruction: 'Xem bộ sưu tập và nguồn tư liệu',
    closing: 'Lần tới ra phố cổ, hãy nhìn xem mình đang đứng ở lớp thời gian nào.',
  },
} as const;

export const DAY_PHASES = ['Sáng', 'Trưa', 'Chiều', 'Đêm'] as const;
export const PROGRESS_LABEL = 'Tiến độ câu chuyện';

export const LAYERS = [
  { id: 'co', label: 'Thăng Long cổ', color: '#C94C3A' },
  { id: 'a_au', label: 'Giao thoa Á–Âu', color: '#E5A93C' },
  { id: 'nay', label: 'Hôm nay', color: '#4F8A62' },
] as const;

export const MAP_COPY = {
  badge: 'Bản đồ tương tác 2D',
  title: 'Bản đồ phố cổ Hà Nội',
  subtitle: 'Chạm một lớp để nhìn các địa danh. Kéo bản đồ bằng một ngón, chụm hai ngón hoặc dùng nút để thu phóng.',
  zoomIn: 'Phóng to',
  zoomOut: 'Thu nhỏ',
  resetView: 'Đặt lại góc nhìn',
  layersLabel: 'Các lớp thời gian',
  legendLabel: 'Chú giải màu',
  timelineLabel: 'Dòng thời gian',
  unverified: 'Đang kiểm chứng',
} as const;

export const TOKENS = [
  { id: 'token_pho_co', layer: 'co', x: 22, title: 'Kỷ vật Thăng Long cổ', shortLabel: 'Cổ', fact: 'Một dấu nhớ của lớp Thăng Long cổ.' },
  { id: 'token_xich_lo', layer: 'a_au', x: 52, title: 'Kỷ vật giao thoa Á–Âu', shortLabel: 'Á–Âu', fact: 'Một dấu nhớ của lớp giao thoa Á–Âu.' },
  { id: 'token_ganh_hoa', layer: 'nay', x: 82, title: 'Kỷ vật hôm nay', shortLabel: 'Hôm nay', fact: 'Một dấu nhớ của nhịp sống hôm nay.' },
] as const;

export const GAME_COPY = {
  badge: 'Minigame dạo phố 2D',
  title: 'Dạo bước phố cổ',
  subtitle: 'Dùng A / D, phím mũi tên hoặc nút điều khiển để nhặt ba kỷ vật, mỗi kỷ vật thuộc một lớp thời gian.',
  count: 'Kỷ vật đã tìm',
  left: 'Trái',
  right: 'Phải',
  collect: 'Nhặt kỷ vật',
  collected: 'Đã nhặt',
  moveHint: 'Di chuyển đến gần các ngôi sao để nhặt kỷ vật.',
} as const;

export const MEMORY_COPY = {
  badge: 'Hành trang ký ức',
  title: 'Sổ tay ký ức Hà Nội',
  subtitle: 'Ba kỷ vật bạn nhặt được, xếp theo dòng thời gian.',
  progress: 'Hoàn thành',
  reset: 'Dạo lại từ đầu',
  confirmReset: 'Chạm lần nữa để dạo lại từ đầu',
  landmarkCollection: 'Bộ sưu tập địa danh',
  foodCollection: 'Bộ sưu tập ẩm thực',
  tasted: 'Đã thưởng thức',
  notSaved: 'Chưa lưu',
  collected: 'Đã nhặt',
  notCollected: 'Chưa nhặt',
  tokenTimeline: 'Dòng thời gian kỷ vật',
} as const;

export const SOURCES_COPY = {
  open: 'Xem nguồn tư liệu',
  close: 'Đóng nguồn tư liệu',
  heading: 'Nguồn tư liệu',
  author: 'Tác giả',
  license: 'Giấy phép',
  usedIn: 'Dùng trong',
} as const;

export const NOTIFICATION_COPY = {
  landmark: (name: string) => `+1 Ký ức địa danh: ${name}!`,
  foodRemoved: (name: string) => `Đã gỡ "${name}" khỏi sổ tay ẩm thực.`,
  foodAdded: (name: string) => `+1 Món ngon Hà Nội: ${name}!`,
  token: (name: string) => `★ Mở khóa kỷ vật phố cổ: ${name}!`,
  reset: 'Đã đặt lại toàn bộ sổ tay hành trình!',
} as const;
