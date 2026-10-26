// Media manifest. Files live in web 3/public/media/**. Every item carries its credit + license;
// SourcesPanel lists them all. `team` = made by nhóm 23GT2 (Drive "TƯ LIỆU", file Word).

export type MediaImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  credit: string;
  license: string;
  sourceUrl?: string;
  team?: boolean;
};

export type MediaVideo = {
  youtubeId: string;
  title: string;
  channel: string;
};

export type MediaAudio = {
  id: string;
  src: string;
  title: string;
  credit: string;
  license: string;
  sourceUrl: string;
};

const TEAM_DRAWN = { credit: 'Nhóm 23GT2', license: 'Nhóm tự vẽ (Drive TƯ LIỆU)', team: true } as const;
const TEAM_AI = { credit: 'Nhóm 23GT2', license: 'Nhóm tạo bằng AI (Dreamina)', team: true } as const;
const commons = (credit: string, license: string, sourceUrl: string) => ({ credit: `${credit} / Wikimedia Commons`, license, sourceUrl });

export const IMAGES: Record<string, MediaImage> = {
  // Tranh nhóm tự vẽ (Drive TƯ LIỆU / Bản hoạt hình tổng hợp)
  ill_hang_bac: { src: '/media/team/ill-hang-bac.webp', alt: 'Tranh vẽ phố Hàng Bạc với biển tên phố và quán cà phê', width: 1200, height: 800, ...TEAM_DRAWN },
  ill_tho_bac: { src: '/media/team/ill-tho-bac.webp', alt: 'Tranh vẽ người thợ bạc già đang chạm bạc bên bàn làm việc', width: 1200, height: 675, ...TEAM_DRAWN },
  ill_hang_ma: { src: '/media/team/ill-hang-ma.webp', alt: 'Tranh vẽ cửa hàng Hàng Mã đỏ rực đồ trang trí Tết', width: 1200, height: 800, ...TEAM_DRAWN },
  ill_hang_ma_dem: { src: '/media/team/ill-hang-ma-dem.webp', alt: 'Tranh vẽ phố Hàng Mã về đêm treo đầy đèn lồng', width: 1200, height: 762, ...TEAM_DRAWN },
  ill_hang_ma_trung_thu: { src: '/media/team/ill-hang-ma-trung-thu.webp', alt: 'Tranh vẽ quầy đèn Trung Thu hình cá chép ở Hàng Mã', width: 1200, height: 900, ...TEAM_DRAWN },
  ill_hoang_thanh: { src: '/media/team/ill-hoang-thanh.webp', alt: 'Tranh vẽ toàn cảnh Hoàng Thành Thăng Long nhìn từ trên cao', width: 1200, height: 674, ...TEAM_DRAWN },
  ill_doan_mon: { src: '/media/team/ill-doan-mon.webp', alt: 'Tranh vẽ Đoan Môn, Hoàng Thành Thăng Long', width: 1200, height: 675, ...TEAM_DRAWN },
  ill_van_mieu: { src: '/media/team/ill-van-mieu.webp', alt: 'Tranh vẽ Khuê Văn Các, Văn Miếu – Quốc Tử Giám', width: 1200, height: 1008, ...TEAM_DRAWN },
  ill_khue_van_cac_dem: { src: '/media/team/ill-khue-van-cac-dem.webp', alt: 'Tranh vẽ Khuê Văn Các và giếng Thiên Quang dưới trăng', width: 1200, height: 675, ...TEAM_DRAWN },
  ill_bia_tien_si: { src: '/media/team/ill-bia-tien-si.webp', alt: 'Tranh vẽ hàng bia Tiến sĩ đặt trên lưng rùa đá', width: 1200, height: 900, ...TEAM_DRAWN },
  ill_hoa_lo: { src: '/media/team/ill-hoa-lo.webp', alt: 'Tranh vẽ cổng Maison Centrale, di tích Nhà tù Hỏa Lò', width: 1200, height: 545, ...TEAM_DRAWN },
  ill_hoa_lo_trong: { src: '/media/team/ill-hoa-lo-trong.webp', alt: 'Tranh vẽ phòng giam tập thể trong Nhà tù Hỏa Lò', width: 1200, height: 800, ...TEAM_DRAWN },
  ill_the_huc: { src: '/media/team/ill-the-huc.webp', alt: 'Tranh vẽ cầu Thê Húc đỏ dẫn vào Đền Ngọc Sơn', width: 1200, height: 745, ...TEAM_DRAWN },
  ill_thap_rua: { src: '/media/team/ill-thap-rua.webp', alt: 'Tranh vẽ Tháp Rùa giữa Hồ Gươm lúc hoàng hôn', width: 1200, height: 676, ...TEAM_DRAWN },
  ill_den_ngoc_son: { src: '/media/team/ill-den-ngoc-son.webp', alt: 'Tranh vẽ Đền Ngọc Sơn bên Hồ Gươm', width: 1200, height: 800, ...TEAM_DRAWN },

  // Ảnh mô phỏng trải nghiệm (file Word)
  passport_1: { src: '/media/team/passport-1.webp', alt: 'Ảnh mô phỏng: nhóm bạn quét QR nhận con dấu trên Passport giải đố ở Hàng Mã', width: 1000, height: 1000, ...TEAM_AI },
  passport_2: { src: '/media/team/passport-2.webp', alt: 'Ảnh mô phỏng: nhóm bạn khoe Passport đã đóng dấu giữa phố cổ', width: 1000, height: 1000, ...TEAM_AI },

  // Tư liệu tham khảo trong file Word
  map_36_pho: {
    src: '/media/ref/map-36-pho.webp',
    alt: 'Bản đồ minh họa Hà Nội 36 phố phường với danh thắng và món ăn nổi tiếng',
    width: 980,
    height: 708,
    credit: 'Swift247 – “Tết cùng Hà Nội 36 phố phường”',
    license: 'Tư liệu tham khảo, giữ nguyên nguồn',
    sourceUrl: 'https://swift247.vn/tet-cung-ha-noi-36-pho-phuong/',
  },

  // Ảnh Wikimedia Commons cho các điểm nhóm chưa có ảnh
  hang_dong: { src: '/media/commons/hang-dong.webp', alt: 'Góc phố Hàng Đồng, Hà Nội', width: 1100, height: 825, ...commons('Phan Minh Tuấn', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Ph%E1%BB%91_H%C3%A0ng_%C4%90%E1%BB%93ng,_H%C3%A0_N%E1%BB%99i_001.JPG') },
  giang: { src: '/media/commons/giang.webp', alt: 'Lối vào Cà phê Giảng trong ngõ 39 Nguyễn Hữu Huân', width: 1100, height: 1467, ...commons('Amenoc', 'CC0', 'https://commons.wikimedia.org/wiki/File:Egg_coffee_Caf%C3%A9_Giang,_lane_39,_since_1946.jpg') },
  bun_cha: { src: '/media/commons/bun-cha.webp', alt: 'Một suất bún chả Hà Nội (ảnh minh họa món ăn)', width: 1100, height: 733, ...commons('Valentin Orange', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Bun-cha-hanoi.jpg') },
  hoi_quan: { src: '/media/commons/hoi-quan.webp', alt: 'Hội quán Quảng Đông – Trung tâm văn hóa nghệ thuật 22 Hàng Buồm', width: 1100, height: 733, ...commons('NKSTTSSHNVN', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:H%E1%BB%99i_qu%C3%A1n_Qu%E1%BA%A3ng_%C4%90%C3%B4ng_22_H%C3%A0ng_Bu%E1%BB%93m.jpg') },
  bach_ma: { src: '/media/commons/bach-ma.webp', alt: 'Mặt tiền Đền Bạch Mã trên phố Hàng Buồm', width: 1100, height: 619, ...commons('Donald Trung', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Bach_Ma_Temple,_Hanoi_(2018)_01.jpg') },
  ma_may: { src: '/media/commons/ma-may.webp', alt: 'Mái ngói và hành lang gỗ của nhà cổ 87 Mã Mây', width: 1100, height: 825, ...commons('Christophe95', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Heritage_House_in_Hanoi.jpg') },
  o_quan_chuong: { src: '/media/commons/o-quan-chuong.webp', alt: 'Cổng Ô Quan Chưởng với vòm cuốn và vọng lâu', width: 1100, height: 825, ...commons('Christophe95', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:%C4%90%C3%B4ng-Hoa_Gate.jpg') },
  hang_buom: { src: '/media/commons/hang-buom.webp', alt: 'Một ngõ nhỏ trên phố Hàng Buồm', width: 1100, height: 1467, ...commons('Zack Knowles', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:H%C3%A0ng_Bu%E1%BB%93m,_Ho%C3%A0n_Ki%E1%BA%BFm,_H%C3%A0_N%E1%BB%99i,_Vietnam_-_panoramio.jpg') },
};

// Videos listed in the doc (mục 2.B). Embedded from YouTube, not re-hosted.
export const VIDEOS: Record<string, MediaVideo> = {
  hang_bac: { youtubeId: 'mxDXnpcmIuE', title: 'Tái hiện ký ức phường nghề phố cổ Hà Nội tại Đình Kim Ngân', channel: 'Hanoi Review' },
  hang_dong: { youtubeId: 'xzjcesOl__k', title: 'Nghề gò đồng ở phố Hàng Đồng', channel: 'Nhịp sống Hà Nội' },
  hang_buom: { youtubeId: 'V4qPTJONmvY', title: 'Sống ở phố Hàng Buồm', channel: 'Nhịp sống Hà Nội' },
  hoi_quan: { youtubeId: 'Bp6qJzqvv4U', title: 'Khám phá Hội Quán Quảng Đông giữa lòng Hà Nội', channel: 'Nhịp sống Hà Nội' },
  hang_chieu: { youtubeId: '1sX9UWGFjEE', title: 'Nhịp sống phố Hàng Chiếu', channel: 'Nhịp sống Hà Nội' },
  hang_ma: { youtubeId: '48uEBpOzpbY', title: 'Nhộn nhịp phố Hàng Mã', channel: 'Nhịp sống Hà Nội' },
};

export const AUDIO: Record<string, MediaAudio> = {
  pho_co: {
    id: 'pho_co',
    src: '/media/audio/pho-co-hang-trong.mp3',
    title: 'Nửa đêm phố Hàng Trống: tiếng hát cô bán quần áo',
    credit: 'zarahinhanoi / Radio Aporee (thu tại 2A Lý Quốc Sư, 2017)',
    license: 'Public Domain Mark 1.0',
    sourceUrl: 'https://archive.org/details/aporee_39166_44736',
  },
  go_ren: {
    id: 'go_ren',
    src: '/media/audio/go-ren.mp3',
    title: 'Tiếng búa gò kim loại thủ công',
    credit: 'Dagentle / Wikimedia Commons (tiếng thợ rèn, dùng để gợi không khí gò đồng)',
    license: 'CC BY-SA 4.0',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:A_Local_Blacksmith_Sound_of_Hardwork.ogg',
  },
};

// Which media belongs to which stop (TOUR_STOPS[n]) and card (PLACE_CARDS[id]).
// Image keys point into IMAGES; missing keys are simply skipped by the UI.
export const STOP_MEDIA: Record<number, { image?: string; video?: string; audio?: string }> = {
  1: { image: 'ill_doan_mon' },
  2: { image: 'ill_tho_bac', video: 'hang_bac' },
  3: { image: 'hang_dong', video: 'hang_dong', audio: 'go_ren' },
  4: { image: 'giang' },
  5: { image: 'bun_cha' },
  6: { image: 'hoi_quan', video: 'hoi_quan' },
  7: { image: 'bach_ma' },
  8: { image: 'ma_may' },
  9: { image: 'o_quan_chuong', video: 'hang_chieu' },
  10: { image: 'ill_hang_ma_dem', video: 'hang_ma' },
  12: { image: 'ill_thap_rua', audio: 'pho_co' },
};

export const CARD_MEDIA: Record<string, { images: string[]; video?: string; audio?: string }> = {
  hang_bac: { images: ['ill_hang_bac', 'ill_tho_bac'], video: 'hang_bac' },
  hang_ma: { images: ['ill_hang_ma', 'ill_hang_ma_dem', 'ill_hang_ma_trung_thu'], video: 'hang_ma' },
  hang_dong: { images: ['hang_dong'], video: 'hang_dong', audio: 'go_ren' },
  hang_buom: { images: ['bach_ma', 'hoi_quan', 'hang_buom'], video: 'hang_buom' },
  hoang_thanh: { images: ['ill_hoang_thanh', 'ill_doan_mon'] },
  van_mieu: { images: ['ill_van_mieu', 'ill_khue_van_cac_dem', 'ill_bia_tien_si'] },
  hoa_lo: { images: ['ill_hoa_lo', 'ill_hoa_lo_trong'] },
  ho_guom: { images: ['ill_the_huc', 'ill_thap_rua', 'ill_den_ngoc_son', 'o_quan_chuong'] },
};

// Section-level media.
export const SECTION_MEDIA = {
  heroAudio: 'pho_co', // AUDIO key
  passport: ['passport_1', 'passport_2'], // IMAGES keys: AI mock-ups of the game (team-made)
  map36: 'map_36_pho', // IMAGES key: reference map of 36 phố phường
} as const;

export const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
