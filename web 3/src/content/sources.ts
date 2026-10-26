export type StorySource = {
  id: string;
  title: string;
  author: string;
  url: string;
  license: string;
  usedIn: string[];
};

// Links cited in the team's research doc (23GT2). Image/video licenses still to be filled by the team.
export const SOURCES: StorySource[] = [
  { id: 'hoang_thanh', title: 'Hoàng Thành Thăng Long', author: 'Trung tâm Bảo tồn Di sản Thăng Long – Hà Nội', url: 'https://hoangthanhthanglong.com', license: '[CHƯA CÓ NỘI DUNG]', usedIn: ['S4', 'S5'] },
  { id: 'van_mieu', title: 'Văn Miếu – Quốc Tử Giám', author: 'Trung tâm Hoạt động Văn hóa Khoa học Văn Miếu – Quốc Tử Giám', url: 'https://vanmieu.gov.vn/vi', license: '[CHƯA CÓ NỘI DUNG]', usedIn: ['S5'] },
  { id: 'hoa_lo', title: 'Di tích Nhà tù Hỏa Lò', author: 'Di tích Nhà tù Hỏa Lò', url: 'https://hoalo.vn/', license: '[CHƯA CÓ NỘI DUNG]', usedIn: ['S5'] },
  { id: 'ho_guom', title: 'Khám phá Hồ Hoàn Kiếm Hà Nội', author: 'Mia.vn', url: 'https://mia.vn/cam-nang-du-lich/kham-pha-ho-hoan-kiem-ha-noi-15046', license: '[CHƯA CÓ NỘI DUNG]', usedIn: ['S5'] },
  { id: 'osm', title: 'Nền bản đồ và tọa độ 12 điểm (OpenStreetMap, Nominatim)', author: 'OpenStreetMap contributors', url: 'https://www.openstreetmap.org/copyright', license: 'ODbL 1.0', usedIn: ['S4'] },
  { id: 'vietnam_travel', title: 'Khám phá Khu Phố Cổ theo cách của bạn', author: 'Du lịch Việt Nam', url: 'https://vietnam.travel/node/915', license: '[CHƯA CÓ NỘI DUNG]', usedIn: ['S3'] },
  { id: 'unesco_cipher', title: 'School tourism project: cultural history game "Cipher artifacts"', author: 'UNESCO', url: 'https://www.unesco.org/creativity/en/policy-monitoring-platform/school-tourism-project-cultural-history-game-cipher-artifacts', license: '[CHƯA CÓ NỘI DUNG]', usedIn: ['S3'] },
];
export const SOURCE_PLACEHOLDER = '[CHƯA CÓ NỘI DUNG]';
