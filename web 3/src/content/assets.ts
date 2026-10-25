export type StoryAsset = {
  id: string;
  path: string;
  section: 's1' | 's3' | 's4' | 's5' | 's6';
  kind: 'audio' | 'image' | 'video';
  status: 'missing' | 'ready';
};

export const ASSETS: StoryAsset[] = [
  { id: 'AUD_S1_01', path: '/assets/s1/AUD_S1_01.mp3', section: 's1', kind: 'audio', status: 'missing' },
  { id: 'IMG_S3_01', path: '/assets/s3/IMG_S3_01.webp', section: 's3', kind: 'image', status: 'missing' },
  { id: 'IMG_S3_02', path: '/assets/s3/IMG_S3_02.webp', section: 's3', kind: 'image', status: 'missing' },
  { id: 'IMG_S3_03', path: '/assets/s3/IMG_S3_03.webp', section: 's3', kind: 'image', status: 'missing' },
  { id: 'IMG_S4_01_old', path: '/assets/s4/IMG_S4_01_old.webp', section: 's4', kind: 'image', status: 'missing' },
  { id: 'IMG_S4_01_new', path: '/assets/s4/IMG_S4_01_new.webp', section: 's4', kind: 'image', status: 'missing' },
  { id: 'IMG_S4_02_old', path: '/assets/s4/IMG_S4_02_old.webp', section: 's4', kind: 'image', status: 'missing' },
  { id: 'IMG_S4_02_new', path: '/assets/s4/IMG_S4_02_new.webp', section: 's4', kind: 'image', status: 'missing' },
  { id: 'VID_S5_01', path: '/assets/s5/VID_S5_01.mp4', section: 's5', kind: 'video', status: 'missing' },
  { id: 'IMG_S6_01', path: '/assets/s6/IMG_S6_01.webp', section: 's6', kind: 'image', status: 'missing' },
];
