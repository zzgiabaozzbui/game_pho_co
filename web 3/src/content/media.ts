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

export const IMAGES: Record<string, MediaImage> = {};

// Videos listed in the doc (mục 2.B). Embedded from YouTube, not re-hosted.
export const VIDEOS: Record<string, MediaVideo> = {
  hang_bac: { youtubeId: 'mxDXnpcmIuE', title: 'Tái hiện ký ức phường nghề phố cổ Hà Nội tại Đình Kim Ngân', channel: 'Hanoi Review' },
  hang_dong: { youtubeId: 'xzjcesOl__k', title: 'Nghề gò đồng ở phố Hàng Đồng', channel: 'Nhịp sống Hà Nội' },
  hang_buom: { youtubeId: 'V4qPTJONmvY', title: 'Sống ở phố Hàng Buồm', channel: 'Nhịp sống Hà Nội' },
  hoi_quan: { youtubeId: 'Bp6qJzqvv4U', title: 'Khám phá Hội Quán Quảng Đông giữa lòng Hà Nội', channel: 'Nhịp sống Hà Nội' },
  hang_chieu: { youtubeId: '1sX9UWGFjEE', title: 'Nhịp sống phố Hàng Chiếu', channel: 'Nhịp sống Hà Nội' },
  hang_ma: { youtubeId: '48uEBpOzpbY', title: 'Nhộn nhịp phố Hàng Mã', channel: 'Nhịp sống Hà Nội' },
};

export const AUDIO: Record<string, MediaAudio> = {};

// Which media belongs to which stop (TOUR_STOPS[n]) and card (PLACE_CARDS[id]).
// Image keys point into IMAGES; missing keys are simply skipped by the UI.
export const STOP_MEDIA: Record<number, { image?: string; video?: string; audio?: string }> = {};
export const CARD_MEDIA: Record<string, { images: string[]; video?: string; audio?: string }> = {};

// Section-level media.
export const SECTION_MEDIA = {
  heroAudio: 'pho_co', // AUDIO key
  passport: ['passport_1', 'passport_2'], // IMAGES keys: AI mock-ups of the game (team-made)
  map36: 'map_36_pho', // IMAGES key: reference map of 36 phố phường
} as const;

export const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
