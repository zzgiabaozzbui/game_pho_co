export type StoryAsset = {
  id: string;
  path: string;
  section: 's1' | 's3' | 's4' | 's5' | 's6';
  kind: 'audio' | 'image' | 'video';
  status: 'missing' | 'ready';
  credit?: string;
  license?: string;
  sourceUrl?: string;
  youtubeId?: string;
};

const TEAM = { credit: 'Nhóm 23GT2', license: 'Ký hoạ nhóm tự vẽ' } as const;

export const ASSETS: StoryAsset[] = [
  { id: 'AUD_S1_01', path: '/media/audio/pho-co-hang-trong.mp3', section: 's1', kind: 'audio', status: 'ready', credit: 'Phố Hàng Trống lúc nửa đêm – zarahinhanoi / Radio Aporee', license: 'Public Domain Mark 1.0', sourceUrl: 'https://archive.org/details/aporee_39166_44736' },
  // S3: ảnh thật mặt sau thẻ phố nghề (Hàng Bạc, Hàng Đồng, Hàng Mã)
  { id: 'IMG_S3_01', path: '/media/commons/kim-ngan.webp', section: 's3', kind: 'image', status: 'ready', credit: 'Christophe95 / Wikimedia Commons', license: 'CC BY-SA 4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kim_Ng%C3%A2n_Temple_3.jpg' },
  { id: 'IMG_S3_02', path: '/media/commons/hang-dong.webp', section: 's3', kind: 'image', status: 'ready', credit: 'Phan Minh Tuấn / Wikimedia Commons', license: 'CC BY-SA 4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ph%E1%BB%91_H%C3%A0ng_%C4%90%E1%BB%93ng,_H%C3%A0_N%E1%BB%99i_001.JPG' },
  { id: 'IMG_S3_03', path: '/media/commons/hang-ma.webp', section: 's3', kind: 'image', status: 'ready', credit: 'Christophe95 / Wikimedia Commons', license: 'CC BY-SA 4.0', sourceUrl: 'https://commons.wikimedia.org/wiki/File:H%C3%A0ng_M%C3%A3_Street,_Hanoi.jpg' },
  // S4: ảnh thật (Drive TƯ LIỆU của nhóm) ↔ ký hoạ nhóm vẽ cùng góc
  { id: 'IMG_S4_01_old', path: '/media/ref/hang-bac-anh-that.webp', section: 's4', kind: 'image', status: 'ready', credit: 'Ảnh tư liệu nhóm sưu tầm (Drive TƯ LIỆU)', license: 'Tư liệu tham khảo' },
  { id: 'IMG_S4_01_new', path: '/media/team/ill-hang-bac.webp', section: 's4', kind: 'image', status: 'ready', ...TEAM },
  { id: 'IMG_S4_02_old', path: '/media/ref/thap-rua-anh-that.webp', section: 's4', kind: 'image', status: 'ready', credit: 'BQL Di tích – Danh thắng Hà Nội (banqldtdthanoi.vn)', license: 'Tư liệu tham khảo', sourceUrl: 'https://banqldtdthanoi.vn/di-tich-do-ban-quan-ly-truc-tiep/cum-di-tich-quoc-gia-dac-biet-ho-hoan-kiem-va-den-ngoc-son-di-tich-den-ba-kieu' },
  { id: 'IMG_S4_02_new', path: '/media/team/ill-thap-rua.webp', section: 's4', kind: 'image', status: 'ready', ...TEAM },
  // S5: video đêm trên phố cổ, nhúng từ YouTube
  { id: 'VID_S5_01', path: '', section: 's5', kind: 'video', status: 'ready', credit: 'Hanoi Life (YouTube)', license: 'Nhúng YouTube', sourceUrl: 'https://youtu.be/7rt3ZFYw7Qo', youtubeId: '7rt3ZFYw7Qo' },
  // S6: ảnh mô phỏng trải nghiệm Passport (nhóm tạo bằng AI Dreamina)
  { id: 'IMG_S6_01', path: '/media/team/passport-1.webp', section: 's6', kind: 'image', status: 'ready', credit: 'Nhóm 23GT2', license: 'Ảnh mô phỏng tạo bằng AI (Dreamina)' },
];
