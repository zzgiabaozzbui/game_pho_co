// Chữ theo kịch bản "Ký hoạ phố nghề – Giải mã Hà Thành" (tài liệu 23GT2), đặt vào bố cục 6 đoạn của bản cũ.
// Mạch kể: nỗi lo khi đi phố cổ → các trải nghiệm miễn phí (mỗi đoạn "qua phần này bạn có thể…") → lời mời Tour Game Hà Nội (web 1).
export const STORY = {
  s1: {
    badge: '✦ KÝ HOẠ PHỐ NGHỀ · GIẢI MÃ HÀ THÀNH',
    headline: 'Lịch trình trải nghiệm di sản thông minh',
    lead: 'Một ngày ở phố cổ trọn vẹn, không đứt gãy: không chỉ chơi mà còn hiểu văn hoá nơi mình đến.',
    instruction: 'Bắt đầu với lịch trình trong ngày',
    // Bóng thoại của Phượt thủ đi dưới skyline (khác lời Mèo trong khung phía trên).
    walkerLines: [
      'Chạm vào từng công trình phía sau mình xem nào!',
      'Hôm nay mình đi hết một ngày phố cổ, đi cùng không?',
      'Sáng phố nghề, chiều di sản, tối dạo Hồ Gươm. Chốt!',
      'Nhớ mang giày êm nhé, tuyến này toàn đi bộ đó.',
      'Kéo xuống dưới, Mèo đã sắp sẵn lịch trình rồi!',
    ],
    catDialogue: 'Rủ nhau thì hào hứng, nhưng đến ngày lại không biết đi đâu?',
    dialogues: [
      'Rủ nhau đi phố cổ thì hào hứng, nhưng đến ngày lại không biết đi đâu?',
      'Người muốn cà phê chụp ảnh, người muốn ăn vặt, người thích dạo mát… tìm cả tiếng vẫn chưa chốt được lộ trình.',
      'Đến nơi thì đi qua Hàng Bạc, Hàng Đồng, chụp vội một kiểu ảnh rồi lướt qua, chẳng kịp hiểu con phố ấy có gì.',
      'Vì thế chúng tôi mang đến cho bạn những trải nghiệm miễn phí: không còn đắn đo về lịch trình, và hiểu được nơi mình sắp đến.',
      'Đi cùng Mèo nhé! Mình sẽ cùng nhau đi trọn một ngày ở phố cổ.',
    ],
  },
  s2: {
    badge: 'BẢN ĐỒ TOUR MẪU',
    headline: 'Bản đồ tour mẫu: 1 ngày giải mã di sản phố cổ',
    lead: 'Lịch trình trọn ngày, sắp sẵn cho bạn',
    instruction: 'Chạm một nhóm để xem các điểm dừng trên bản đồ',
  },
  s3: {
    badge: 'PHỐ NGHỀ',
    headline: 'Phố nghề',
    lead: 'Có lịch trình rồi, hãy chậm lại một chút. Mỗi con phố bạn đi qua đều mang một câu chuyện riêng, và khi hiểu nó, bước chân của bạn sẽ khác đi.',
    instruction: 'Lật thẻ để đọc chuyện',
  },
  s4: {
    badge: 'DI SẢN',
    headline: 'Di sản trên tuyến',
    lead: 'Rời phố nghề, hành trình đưa bạn đến với di sản. Dấu thời gian vẫn còn đó, chỉ chờ bạn nhận ra những gì đã đổi thay và những gì còn ở lại.',
    instruction: 'Kéo thanh để so sánh xưa và nay',
  },
  s5: {
    badge: 'ĐÊM PHỐ CỔ',
    headline: 'Khám phá đêm phố cổ',
    lead: 'Khi phố lên đèn cũng là lúc dừng chân: một chỗ ngồi nghỉ, một món ngon và một buổi tối thong thả để cảm nhận nhịp sống phố cổ.',
    instruction: 'Bấm xem video phố cổ về đêm',
  },
  s6: {
    badge: 'PASSPORT',
    headline: 'Passport của bạn',
    lead: 'Đừng chỉ đi qua Hà Nội. Hãy khám phá những câu chuyện đang chờ được giải mã.',
    instruction: 'Xem bảng kết quả và nguồn tư liệu',
    closing: 'Một ngày ở phố cổ khép lại. Bạn đã có lịch trình cho riêng mình, hiểu thêm về những con phố, những di sản và hương vị nơi đây — tất cả đều miễn phí. Đừng chỉ đi qua Hà Nội, hãy khám phá những câu chuyện đang chờ được giải mã.',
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
  subtitle: 'Chẳng phải đắn đo nữa: bạn hoàn toàn có thể tự mình trải nghiệm và lên lịch trình cho một ngày ý nghĩa ở phố cổ Hà Nội.',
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
  subtitle: 'Trước khi khép lại một ngày, hãy dạo thêm một vòng phố pixel và nhận ba con dấu Passport bằng A / D, phím mũi tên hoặc nút điều khiển.',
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
  subtitle: 'Mọi nơi bạn đã ghé đều được giữ lại ở đây, như một cuốn sổ nhỏ của chuyến đi. Chụp màn hình để chia sẻ lên Threads, Instagram, TikTok, Facebook.',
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

// Lời mời cuối trang: tính năng của tour game lấy theo web 1 (game truy tìm kho báu phố cổ). Chưa liên kết web 1, nút hiện "Coming soon".
export const CTA_COPY = {
  badge: 'Tour Game Hà Nội',
  title: 'Ngoài ra, chúng tôi còn mang đến một trải nghiệm thú vị khác: Tour Game Hà Nội',
  free: 'Và nếu bạn muốn bước hẳn vào câu chuyện ấy, Tour Game Hà Nội đang chờ bạn:',
  game: [
    'Check-in bằng ảnh tại từng trạm phố để mở câu đố',
    'Giải đố văn hoá – lịch sử, nhận gợi ý sang trạm kế tiếp',
    'Mở hòm thưởng và tìm tới kho báu văn hoá cuối hành trình',
  ],
  gift: 'Những thử thách và phần quà đặc biệt đang chờ bạn khám phá.',
  button: '★ Coming soon · Sắp ra mắt',
} as const;


// Nhạc nền (MP3, phát sau lần chạm đầu tiên — iOS cần play() trong cú chạm); nguồn ghi trong sources.ts.
export const MUSIC = {
  src: '/media/audio/gymnopedie-1.mp3',
  title: 'Nhạc nền: Erik Satie – Gymnopédie số 1 (Robin Alciatore, piano)',
  on: '♪ Bật nhạc nền',
  off: '♪ Tắt nhạc nền',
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
