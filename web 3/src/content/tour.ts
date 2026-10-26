// Content from "23GT2-Công nghệ.docx" (nhóm 23GT2, 2026-10). Do not add facts that are not in that doc.
// verified=false: copied from the team's research, still waiting for the team to check against the cited source.

export const SITE = {
  name: 'Ký hoạ phố nghề',
  tagline: 'Giải mã Hà Thành',
  message: 'Khám phá Hà Nội bằng cách chơi mà học, học mà chơi',
} as const;

// Doc palette (2.A Concept) kept on top of the pixel-game style.
export const PALETTE = {
  red: '#C0392B', // Đỏ son Phố cổ — CTA, thông điệp chính
  gold: '#D4AC0D', // Vàng đồng hoàng kim — viền, huy hiệu, phần thưởng
  paper: '#FDFEFE', // Trắng kem giấy dó — nền
  moss: '#273746', // Xanh rêu phố cổ — chữ, điều hướng, đường kẻ
} as const;

export const HERO = {
  title: 'Lịch trình trải nghiệm di sản thông minh',
  subtitle: 'Chơi hết mình, hiểu hết nấc: Để mỗi bước chân đều tới di sản.',
  lead: [
    'Bạn muốn có một ngày cuối tuần thật vui cùng nhóm bạn nhưng ngại cảnh loay hoay tìm chỗ ăn, chọn chỗ chơi hay đi lại mỏi chân?',
    'Hãy để chúng tôi lo trọn vẹn lộ trình tối ưu nhất trong ngày. Việc của bạn chỉ là xỏ giày lên phố: vừa thảnh thơi la cà quán xá, vừa cùng nhau lật mở những câu chuyện nghìn năm ẩn giấu sau từng mái ngói, góc phố thân quen.',
  ],
  primaryCta: 'Bắt đầu khám phá',
  secondaryCta: 'Xem lịch trình gợi ý trong ngày',
} as const;

export const PROBLEM = {
  eyebrow: 'Bạn có từng gặp phải cảnh này?',
  title: 'Rủ nhau thì hào hứng, nhưng đến ngày lại không biết đi đâu?',
  pains: [
    {
      title: 'Đau đầu vì lịch trình cụ thể',
      body: 'Người thích cà phê chụp ảnh, người muốn ăn vặt, người thích dạo mát. Tìm kiếm trên mạng cả tiếng vẫn chưa chốt được một lộ trình vừa tiện đường vừa đỡ mỏi chân.',
    },
    {
      title: 'Đến nơi chỉ để check-in',
      body: 'Đi qua Bốt Hàng Đậu, phố Hàng Bạc hay Hàng Than nhưng chỉ dừng lại chụp vội kiểu ảnh check-in rồi lướt qua, không kịp hiểu nơi này có gì đặc sắc.',
    },
    {
      title: 'Buổi đi chơi dần trở nên nhạt nhòa',
      body: 'Cả nhóm tụ tập nhưng cuối cùng lại ngồi bấm điện thoại, thiếu một hoạt động thực sự gắn kết để có kỷ niệm đáng nhớ cùng nhau.',
    },
  ],
  // Group-chat mock (Concept S2): illustrative messages, not real quotes.
  chat: [
    { who: 'A', text: 'Cuối tuần đi phố cổ không cả nhà?' },
    { who: 'B', text: 'Đi! Mà đi đâu trước?' },
    { who: 'C', text: 'Tui muốn cà phê chụp ảnh 📸' },
    { who: 'A', text: 'Tui thì ăn vặt...' },
    { who: 'B', text: 'Search cả tiếng rồi vẫn chưa chốt 😵' },
  ],
} as const;

export const SOLUTION = {
  title: 'Giải pháp dành cho bạn',
  subtitle: 'Chúng tôi mang đến lịch trình trọn gói, kèm gói trải nghiệm trò chơi giải đố tương tác.',
  body: 'Bạn không cần đau đầu tự sắp xếp đường đi. Hệ thống đã vạch sẵn tuyến đường ngắn nhất, dẫn bạn qua những hàng quán chuẩn vị và biến từng góc phố thành một trạm khám phá thú vị. Vừa có chỗ ăn ngon, góc chụp đẹp, lại vừa cùng nhau tìm hiểu những câu chuyện nghìn năm chưa được kể.',
  facts: [
    { q: 'Tour này chơi như thế nào?', a: 'Tour tự túc: hoàn toàn chủ động thời gian, không cần hướng dẫn viên hay gò bó theo đoàn.' },
    { q: 'Đi có vất vả không?', a: '12 điểm dừng, 08:30–19:30, các chặng trong phố cổ đều đi bộ 2–10 phút, có quán cà phê nghỉ chân dọc đường.' },
    { q: 'Chơi xong nhận được gì?', a: 'Bảng kết quả để chia sẻ lên Threads, Instagram, TikTok, Facebook; voucher hoặc quà lưu niệm từ cửa hàng phố nghề (đang kết nối đối tác).' },
  ],
} as const;

export const HOW_TO_PLAY = {
  title: 'Trải nghiệm game: Passport giải đố',
  steps: [
    { title: 'Chọn loại hình', body: 'Di sản, phố nghề, ẩm thực hay góc chụp ảnh: chọn theo sở thích của nhóm.' },
    { title: 'Chọn thẻ địa điểm', body: 'Lật các thẻ địa danh để giữ lại điểm muốn ghé.' },
    { title: 'Tạo hành trình', body: 'Kết nối smartphone, lộ trình được sắp sẵn theo đường ngắn nhất.' },
    { title: 'Đến địa điểm', body: 'Đi bộ thực địa, nhập đáp án ngay trên web để mở chặng tiếp theo.' },
  ],
} as const;

export type StopKind = 'heritage' | 'craft' | 'food' | 'rest';

export type TourStop = {
  n: number;
  time: string;
  name: string;
  address: string;
  mapsQuery: string; // Google Maps place label from the doc
  note: string;
  kind: StopKind;
  x: number; // position in MAP_GEO viewBox units, projected from OpenStreetMap coordinates
  y: number;
  rating?: { score: string; count: string }; // Google Maps, from the team's screenshots (Drive "ảnh tour 1 ngày", 15–17/10/2026)
};

// "Lịch trình 1 ngày" table from the doc.
export const TOUR_STOPS: TourStop[] = [
  { n: 1, time: '08:30 – 09:45', name: 'Hoàng Thành Thăng Long', address: '19C Hoàng Diệu, Điện Biên, Ba Đình', mapsQuery: 'Imperial Citadel of Thang Long', note: 'Điểm khởi đầu', kind: 'heritage', x: 156, y: 191, rating: { score: '4,4', count: '19.556' } },
  { n: 2, time: '10:00 – 10:30', name: 'Đình Kim Ngân (Nghề Kim Hoàn)', address: '42–44 Hàng Bạc, Hoàn Kiếm', mapsQuery: 'Đình Kim Ngân', note: 'Di chuyển 2,2 km từ Hoàng Thành', kind: 'craft', x: 757, y: 300, rating: { score: '4,5', count: '149' } },
  { n: 3, time: '10:30 – 11:00', name: 'Phố nghề Hàng Đồng', address: 'Phố Hàng Đồng, P. Hàng Bồ', mapsQuery: 'Phố Hàng Đồng Hà Nội', note: 'Đi bộ 650 m (5 phút)', kind: 'craft', x: 509, y: 201 },
  { n: 4, time: '11:00 – 11:45', name: 'Giảng Cà Phê (cà phê trứng gốc)', address: '39 Nguyễn Hữu Huân, P. Lý Thái Tổ', mapsQuery: 'Café Giảng', note: 'Đi bộ 400 m (5 phút)', kind: 'rest', x: 839, y: 326, rating: { score: '4,4', count: '17.238' } },
  { n: 5, time: '11:45 – 13:00', name: 'Bún Chả Ta Hà Nội (ăn trưa)', address: '21 Nguyễn Hữu Huân, Hoàn Kiếm', mapsQuery: 'Bun Cha Ta Hanoi', note: 'Đi bộ 100 m (2 phút)', kind: 'food', x: 833, y: 288, rating: { score: '4,4', count: '5.330' } },
  { n: 6, time: '13:00 – 13:30', name: 'Hội quán Quảng Đông (TT Nghệ thuật 22 Hàng Buồm)', address: '22 Hàng Buồm, P. Hàng Buồm', mapsQuery: '22 Hang Buom Culture and Arts Center', note: 'Đi bộ 350 m (7–10 phút)', kind: 'heritage', x: 719, y: 180, rating: { score: '4,6', count: '406' } },
  { n: 7, time: '13:30 – 14:45', name: 'Đền Bạch Mã (Trấn Đông)', address: '76 Hàng Buồm, P. Hàng Buồm', mapsQuery: 'Bach Ma Temple', note: 'Đi bộ 150 m (2 phút)', kind: 'heritage', x: 666, y: 208, rating: { score: '4,5', count: '1.445' } },
  { n: 8, time: '14:45 – 15:45', name: 'Nhà cổ 87 Mã Mây', address: '87 Mã Mây, P. Hàng Buồm', mapsQuery: '87 Ma May Old House', note: 'Đi bộ 180 m (2 phút)', kind: 'heritage', x: 790, y: 288 },
  { n: 9, time: '15:45 – 16:30', name: 'Cửa Ô Quan Chưởng', address: 'Đầu phố Hàng Chiếu, P. Đồng Xuân', mapsQuery: 'Ô Quan Chưởng', note: 'Đi bộ 300 m (4 phút)', kind: 'heritage', x: 724, y: 136 },
  { n: 10, time: '16:30 – 17:00', name: 'Phố sắc màu Hàng Mã', address: 'Phố Hàng Mã, P. Hàng Bồ', mapsQuery: 'Phố Hàng Mã Hà Nội', note: 'Đi bộ 400 m (5 phút)', kind: 'craft', x: 458, y: 173 },
  { n: 11, time: '17:00 – 18:00', name: 'Cà Phê Đinh (báo công & nghỉ chiều)', address: '13 Đinh Tiên Hoàng, tầng 2, P. Hàng Trống', mapsQuery: 'Cafe Dinh Hanoi', note: 'Đi bộ 800 m (10 phút)', kind: 'rest', x: 733, y: 408, rating: { score: '4,6', count: '4.845' } },
  { n: 12, time: '18:00 – 19:30', name: 'Phố đi bộ Hồ Hoàn Kiếm', address: 'Quanh Hồ Gươm, Hoàn Kiếm', mapsQuery: 'Phố đi bộ Hồ Gươm', note: 'Ngay dưới chân Cà Phê Đinh', kind: 'heritage', x: 733, y: 521 },
];

// Base map: web 3/public/media/map/old-quarter.svg, generated from OpenStreetMap (ODbL) for bbox
// 21.0265–21.0400 N, 105.8370–105.8580 E, equirectangular projection, 1000 × 689 units.
export const MAP_GEO = {
  src: '/media/map/old-quarter.svg',
  width: 1000,
  height: 689,
  metersPerUnit: 2.18,
  views: {
    all: { x: 55, y: 90, w: 870, h: 480 }, // toàn tuyến
    core: { x: 630, y: 110, w: 240, h: 320 }, // cụm phố cổ quanh Hàng Buồm – Mã Mây – Hồ Gươm
  },
  credit: '© OpenStreetMap contributors (ODbL)',
  creditUrl: 'https://www.openstreetmap.org/copyright',
} as const;

export const mapsUrl = (stop: TourStop) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${stop.mapsQuery}, ${stop.address}`)}`;

export const STOP_KIND_LABEL: Record<StopKind, string> = {
  heritage: 'Di sản',
  craft: 'Phố nghề',
  food: 'Ẩm thực',
  rest: 'Nghỉ chân',
};

export const MAP_SECTION = {
  title: 'Bản đồ tour mẫu: 1 ngày giải mã di sản phố cổ',
  subtitle: 'Chạm vào từng điểm trên tuyến để xem giờ, địa chỉ và cách đi tiếp.',
  cta: 'Bắt đầu',
  openMaps: 'Mở Google Maps',
  ratingLabel: 'Google Maps',
  ratingReviews: 'đánh giá',
  viewAll: 'Toàn tuyến',
  viewCore: 'Phóng vào phố cổ',
  viewFollow: 'Phóng to điểm đang chọn',
  prevStop: 'Điểm trước',
  nextStop: 'Điểm tiếp theo',
  legTo: 'Chặng tới điểm',
  legend: 'Chú giải',
  routeLegend: 'Tuyến đi theo thứ tự',
  ratingPending: 'Điểm Google: nhóm đang cập nhật',
  ratingNote: 'Điểm chụp từ Google Maps ngày 15–17/10/2026.',
} as const;

export type PlaceCard = {
  id: string;
  title: string;
  kicker: string;
  history: string;
  highlights: string[];
  gameIdea: string;
  sourceIds: string[];
  verified: boolean;
};

// "1A. Nghiên cứu" — phố nghề + điểm di sản trọng tâm.
export const PLACE_CARDS: PlaceCard[] = [
  {
    id: 'hang_bac',
    title: 'Phố Hàng Bạc',
    kicker: 'Nghề kim hoàn',
    history: 'Thời Lê (thế kỷ XV), Thượng thư Bộ Binh Lưu Xuân Tín được giao đúc tiền bạc, đưa thợ làng Châu Khê (Hưng Yên) về Thăng Long lập xưởng; sau đó thợ kim hoàn Đồng Xâm (Thái Bình) và Định Công (Hà Nội) cũng quy tụ về đây.',
    highlights: ['Kỹ nghệ chạm, đậu, đúc, dát', 'Đình Kim Ngân (42–44 Hàng Bạc) thờ tổ nghề đúc bạc'],
    gameIdea: 'Giải đố ý nghĩa hoa văn rồng, phụng, hoa sen; tìm biểu tượng chiếc đe, lò đúc bạc cổ.',
    sourceIds: [],
    verified: false,
  },
  {
    id: 'hang_ma',
    title: 'Phố Hàng Mã',
    kicker: 'Nghề đồ giấy & trang trí',
    history: 'Nguyên thủy sản xuất, buôn bán giấy cúng, đồ mã phục vụ thờ cúng tổ tiên; về sau mở rộng sang đồ trang trí giấy, đèn lồng, đồ chơi dân gian.',
    highlights: ['Sắc đỏ – vàng rực rỡ', 'Trung Thu: đèn ông sao, tiến sĩ giấy, mặt nạ bồi'],
    gameIdea: 'Nhận diện đồ chơi dân gian bị lãng quên (đèn con thỏ...); tìm góc check-in sắc màu.',
    sourceIds: [],
    verified: false,
  },
  {
    id: 'hang_dong',
    title: 'Phố Hàng Đồng',
    kicker: 'Nghề đúc đồng',
    history: 'Do thợ đúc đồng làng Cầu Nôm (Hưng Yên) và làng Ngũ Xá (Hà Nội) lập nên. Ban đầu gọi là phố Hàng Bát Đĩa, sau tập trung hẳn vào nghề đúc và gò đồ đồng.',
    highlights: ['Tiếng đe gò đồng đặc trưng', 'Lư hương, mâm đồng, tượng đồng, cồng chiêng'],
    gameIdea: 'Nghe âm thanh đoán nghề; câu đố về quy trình đúc đồng thủ công.',
    sourceIds: [],
    verified: false,
  },
  {
    id: 'hang_buom',
    title: 'Phố Hàng Buồm',
    kicker: 'Thương cảng & ẩm thực',
    history: 'Thời phong kiến phố nằm sát sông Nhị (sông Hồng) và sông Tô Lịch, là nơi buôn bán buồm, dây thừng, mây tre đan cho thuyền buôn cập bến.',
    highlights: ['Đền Bạch Mã: trấn phía Đông trong Thăng Long tứ trấn', 'Phố ẩm thực, dạo đêm sôi động'],
    gameIdea: 'Trạm ẩm thực: giải mã bí mật chế biến món ăn truyền thống.',
    sourceIds: [],
    verified: false,
  },
  {
    id: 'hoang_thanh',
    title: 'Hoàng Thành Thăng Long',
    kicker: 'Di sản Văn hóa Thế giới',
    history: 'Được UNESCO công nhận; trung tâm quyền lực chính trị liên tục hơn 13 thế kỷ, qua các thời Tiền Lê, Lý, Trần, Lê đến Nguyễn.',
    highlights: ['Đoan Môn, Điện Kính Thiên, Hậu Lâu', 'Kỳ Đài – Cột Cờ Hà Nội'],
    gameIdea: 'Lần theo dấu ấn kiến trúc qua các thời kỳ; tìm hiểu đầu rồng thời Lý, gạch Đại La.',
    sourceIds: ['hoang_thanh'],
    verified: false,
  },
  {
    id: 'van_mieu',
    title: 'Văn Miếu – Quốc Tử Giám',
    kicker: 'Trường đại học đầu tiên',
    history: 'Xây dựng năm 1070 dưới thời vua Lý Thánh Tông, nơi tôn vinh đạo học và các bậc hiền tài.',
    highlights: ['Khuê Văn Các, Hồ Văn, Giếng Thiên Quang', '82 bia Tiến sĩ – Di sản tư liệu thế giới'],
    gameIdea: 'Thử thách "Sĩ tử đi thi": giải thơ cổ, câu đối, tìm hiểu tinh thần hiếu học.',
    sourceIds: ['van_mieu'],
    verified: false,
  },
  {
    id: 'hoa_lo',
    title: 'Di tích Nhà tù Hỏa Lò',
    kicker: 'Maison Centrale',
    history: 'Thực dân Pháp xây năm 1896 để giam giữ các chiến sĩ cách mạng Việt Nam; minh chứng cho sự tàn khốc của chiến tranh và tinh thần bất khuất của dân tộc.',
    highlights: ['Cách kể lịch sử chạm tới cảm xúc', 'Thu hút đông Gen Z và du khách quốc tế'],
    gameIdea: 'Trạm góc nhìn lịch sử: những câu chuyện về lòng quả cảm và tinh thần yêu nước.',
    sourceIds: ['hoa_lo'],
    verified: false,
  },
  {
    id: 'ho_guom',
    title: 'Hồ Hoàn Kiếm – Đền Ngọc Sơn – Ô Quan Chưởng',
    kicker: 'Cụm di sản trung tâm',
    history: 'Hồ Gươm gắn với truyền thuyết vua Lê Lợi trả gươm thần cho Rùa Vàng. Ô Quan Chưởng là cửa ô duy nhất còn lại của kinh thành Thăng Long, xây năm 1749 thời vua Lê Hiển Tông.',
    highlights: ['Đền Ngọc Sơn thờ Trần Hưng Đạo và Văn Xương Đế Quân', 'Cầu Thê Húc, Tháp Bút, Đài Nghiên'],
    gameIdea: 'Đi bộ giải mã kiến trúc cửa ô và các biểu tượng quanh Hồ Gươm.',
    sourceIds: ['ho_guom'],
    verified: false,
  },
];

export const CARDS_SECTION = {
  title: 'Thẻ địa danh',
  subtitle: 'Lướt trái – phải để xem tổng quan từng phố nghề và điểm di sản trên tuyến.',
  prev: 'Thẻ trước',
  next: 'Thẻ sau',
  gameLabel: 'Thử thách trong game',
  unverified: 'Đang kiểm chứng',
} as const;

export type Review = { name: string; text: string; stars: number | null; avatar: string | null };

// S6: the team replaces these with real reviews + their own photos ("tự thay ảnh bản thân").
// Never ship invented quotes here.
export const REVIEWS: Review[] = Array.from({ length: 6 }, (_, i) => ({
  name: `Người chơi ${i + 1}`,
  text: '[CHƯA CÓ NỘI DUNG] — chờ nhóm điền đánh giá thật',
  stars: null,
  avatar: null,
}));

export const CTA = {
  reviewsTitle: 'Những người từng tham gia đã nói gì',
  message: 'Đừng chỉ đi qua Hà Nội. Hãy khám phá những câu chuyện đang chờ được giải mã.',
  startGame: 'Bắt đầu game',
  getItinerary: 'Nhận lịch trình',
} as const;

// Where "Bắt đầu game" goes; set NEXT_PUBLIC_GAME_URL to the live game, otherwise jump to the map.
export const GAME_URL = process.env.NEXT_PUBLIC_GAME_URL || '#tour';

export const SOURCES_COPY = {
  open: 'Xem nguồn tư liệu',
  close: 'Đóng nguồn tư liệu',
  heading: 'Nguồn tư liệu',
  author: 'Tác giả',
  license: 'Giấy phép',
  usedIn: 'Dùng trong',
} as const;
