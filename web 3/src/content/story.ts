// Chữ theo kịch bản "Ký hoạ phố nghề – Giải mã Hà Thành" (tài liệu 23GT2), đặt vào bố cục 6 đoạn của bản cũ.
export const STORY = {
  s1: {
    badge: '✦ KÝ HOẠ PHỐ NGHỀ · GIẢI MÃ HÀ THÀNH',
    headline: 'Lịch trình trải nghiệm di sản thông minh',
    lead: 'Chơi hết mình, hiểu hết nấc: Để mỗi bước chân đều tới di sản.',
    instruction: 'Xem lịch trình gợi ý trong ngày',
    catDialogue: 'Rủ nhau thì hào hứng, nhưng đến ngày lại không biết đi đâu?',
    dialogues: [
      'Rủ nhau thì hào hứng, nhưng đến ngày lại không biết đi đâu?',
      'Người thích cà phê chụp ảnh, người muốn ăn vặt, người thích dạo mát… tìm cả tiếng vẫn chưa chốt được lộ trình.',
      'Bạn muốn một ngày cuối tuần thật vui cùng nhóm bạn nhưng ngại loay hoay tìm chỗ ăn, chọn chỗ chơi hay đi lại mỏi chân?',
      'Hãy để chúng tôi lo trọn vẹn lộ trình tối ưu nhất trong ngày. Việc của bạn chỉ là xỏ giày lên phố!',
      'Vừa có chỗ ăn ngon, góc chụp đẹp, lại vừa cùng nhau giải đố những câu chuyện nghìn năm chưa được kể.',
    ],
  },
  s2: {
    badge: 'BẢN ĐỒ TOUR MẪU',
    headline: 'Bản đồ tour mẫu: 1 ngày giải mã di sản phố cổ',
    lead: 'Phố nghề · Di sản · Ăn uống & dạo phố',
    instruction: 'Chạm một nhóm để xem các điểm dừng trên bản đồ',
  },
  s3: {
    badge: 'PHỐ NGHỀ',
    headline: 'Phố nghề',
    lead: 'Ba con phố nghề trên tuyến: kim hoàn, đúc đồng, đồ giấy',
    instruction: 'Lật thẻ để đọc chuyện',
  },
  s4: {
    badge: 'DI SẢN',
    headline: 'Di sản trên tuyến',
    lead: 'Kiến trúc phố cổ hơn một thế kỷ trước và hôm nay',
    instruction: 'Kéo thanh để so sánh xưa và nay',
  },
  s5: {
    badge: 'ĐÊM PHỐ CỔ',
    headline: 'Khám phá đêm phố cổ',
    lead: 'Phố cổ lên đèn: cà phê, bún chả và phố đi bộ Hồ Gươm',
    instruction: 'Bấm xem video và dạo phố nhận con dấu',
  },
  s6: {
    badge: 'PASSPORT',
    headline: 'Passport của bạn',
    lead: 'Đừng chỉ đi qua Hà Nội. Hãy khám phá những câu chuyện đang chờ được giải mã.',
    instruction: 'Xem bảng kết quả và nguồn tư liệu',
    closing: 'Đừng chỉ đi qua Hà Nội. Hãy khám phá những câu chuyện đang chờ được giải mã.',
  },
} as const;

// S4: hai cặp kiến trúc pixel xưa ↔ nay (dữ kiện + nguồn xem sources.ts).
export const ERA_COPY = {
  hangBac: {
    subtitle: 'Phố đổi bạc "Rue des Changeurs" thời Pháp và hôm nay',
    oldLabel: 'CUỐI THẾ KỶ XIX',
    oldCaption: 'Nhà ống mặt tiền hẹp, mái ngói nghiêng ra phố',
    newCaption: 'Nhà cổ mái ngói xen nhà mới xây, cửa hàng vàng bạc san sát',
    sourceIds: ['nd_hang_bac', 'zn_hang_bac'],
  },
  thapRua: {
    subtitle: 'Tháp xây khoảng năm 1886 trên gò giữa Hồ Gươm',
    oldLabel: '1890–1896',
    oldCaption: 'Tượng "bà đầm xòe" đặt trên đỉnh tháp',
    newCaption: 'Tượng được dời đi từ năm 1896, đỉnh tháp để trống',
    sourceIds: ['nd_thap_rua', 'vne_thap_rua'],
  },
} as const;

export const DAY_PHASES = ['Sáng', 'Trưa', 'Chiều', 'Đêm'] as const;
export const PROGRESS_LABEL = 'Tiến độ hành trình';

export const LAYERS = [
  { id: 'co', label: 'Phố nghề', color: '#C94C3A' },
  { id: 'a_au', label: 'Di sản', color: '#E5A93C' },
  { id: 'nay', label: 'Ăn uống & dạo phố', color: '#4F8A62' },
] as const;

export const MAP_COPY = {
  badge: 'Bản đồ tour mẫu',
  title: 'Bản đồ tour mẫu: 1 ngày giải mã di sản phố cổ',
  subtitle: '12 điểm dừng từ 08:30 đến 19:30.',
  zoomIn: 'Phóng to',
  zoomOut: 'Thu nhỏ',
  resetView: 'Đặt lại góc nhìn',
  layersLabel: 'Nhóm điểm dừng',
  legendLabel: 'Chú giải màu',
  timelineLabel: 'Lịch trình trong ngày',
  unverified: 'Đang kiểm chứng',
} as const;

// Ba "kỷ vật" của minigame giờ là ba con dấu Passport giải đố (concept Passport của tài liệu).
export const TOKENS = [
  { id: 'token_pho_co', layer: 'co', x: 22, title: 'Con dấu Phố nghề', shortLabel: 'Phố nghề', fact: 'Hàng Bạc, Hàng Đồng, Hàng Mã: ba nghề kim hoàn, đúc đồng, đồ giấy.' },
  { id: 'token_xich_lo', layer: 'a_au', x: 52, title: 'Con dấu Di sản', shortLabel: 'Di sản', fact: 'Từ Hoàng Thành tới cửa ô duy nhất còn lại của Thăng Long.' },
  { id: 'token_ganh_hoa', layer: 'nay', x: 82, title: 'Con dấu Ăn uống & dạo phố', shortLabel: 'Ăn & dạo', fact: 'Cà phê trứng, bún chả và một vòng phố đi bộ Hồ Gươm.' },
] as const;

export const GAME_COPY = {
  badge: 'Passport giải đố',
  title: 'Dạo bước, nhận con dấu',
  subtitle: 'Dùng A / D, phím mũi tên hoặc nút điều khiển để nhận ba con dấu Passport, mỗi con dấu là một nhóm điểm dừng.',
  count: 'Con dấu đã nhận',
  left: 'Trái',
  right: 'Phải',
  collect: 'Nhận con dấu',
  collected: 'Đã nhận',
  moveHint: 'Di chuyển đến gần các ngôi sao để nhận con dấu.',
} as const;

export const MEMORY_COPY = {
  badge: 'Bảng kết quả',
  title: 'Passport Ký hoạ phố nghề',
  subtitle: 'Ba con dấu bạn đã nhận, xếp theo lịch trình trong ngày. Chụp màn hình để chia sẻ lên Threads, Instagram, TikTok, Facebook.',
  progress: 'Hoàn thành',
  reset: 'Đi lại từ đầu',
  confirmReset: 'Chạm lần nữa để đi lại từ đầu',
  landmarkCollection: 'Các điểm đã đóng dấu',
  foodCollection: 'Ăn ngon & nghỉ chân',
  tasted: 'Đã ghé',
  notSaved: 'Chưa ghé',
  collected: 'Đã nhận',
  notCollected: 'Chưa nhận',
  tokenTimeline: 'Con dấu theo lịch trình',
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
  landmark: (name: string) => `+1 Con dấu điểm dừng: ${name}!`,
  foodRemoved: (name: string) => `Đã gỡ "${name}" khỏi Passport.`,
  foodAdded: (name: string) => `+1 Điểm ăn ngon: ${name}!`,
  token: (name: string) => `★ Nhận ${name}!`,
  reset: 'Đã đặt lại toàn bộ Passport!',
} as const;
