export type StorySource = {
  id: string;
  title: string;
  author: string;
  url: string;
  license: string;
  usedIn: string[];
};

// Nguồn trích trong tài liệu 23GT2 + nguồn ảnh/video/âm thanh trên trang.
export const SOURCES: StorySource[] = [
  { id: 'hoang_thanh', title: 'Hoàng Thành Thăng Long', author: 'Trung tâm Bảo tồn Di sản Thăng Long – Hà Nội', url: 'https://hoangthanhthanglong.com', license: 'Tư liệu tham khảo', usedIn: ['S4'] },
  { id: 'van_mieu', title: 'Văn Miếu – Quốc Tử Giám', author: 'Trung tâm Hoạt động Văn hóa Khoa học Văn Miếu – Quốc Tử Giám', url: 'https://vanmieu.gov.vn/vi', license: 'Tư liệu tham khảo', usedIn: ['Nghiên cứu'] },
  { id: 'hoa_lo', title: 'Di tích Nhà tù Hỏa Lò', author: 'Di tích Nhà tù Hỏa Lò', url: 'https://hoalo.vn/', license: 'Tư liệu tham khảo', usedIn: ['Nghiên cứu'] },
  { id: 'ho_guom', title: 'Khám phá Hồ Hoàn Kiếm Hà Nội', author: 'Mia.vn', url: 'https://mia.vn/cam-nang-du-lich/kham-pha-ho-hoan-kiem-ha-noi-15046', license: 'Tư liệu tham khảo', usedIn: ['S4', 'S5'] },
  { id: 'vietnam_travel', title: 'Khám phá Khu Phố Cổ theo cách của bạn', author: 'Du lịch Việt Nam', url: 'https://vietnam.travel/node/915', license: 'Tư liệu tham khảo', usedIn: ['S1'] },
  { id: 'unesco_cipher', title: 'School tourism project: cultural history game "Cipher artifacts"', author: 'UNESCO', url: 'https://www.unesco.org/creativity/en/policy-monitoring-platform/school-tourism-project-cultural-history-game-cipher-artifacts', license: 'Tư liệu tham khảo', usedIn: ['S5'] },
  { id: 'team_art', title: 'Ký hoạ phố nghề và ảnh mô phỏng Passport', author: 'Nhóm 23GT2', url: 'https://drive.google.com/drive/folders/12XAYN7BbisnGwqDvagcMN4R9RcBZ8Neb', license: 'Nhóm tự vẽ / tạo bằng AI (Dreamina)', usedIn: ['S3', 'S4', 'S6'] },
  { id: 'google_maps', title: 'Điểm đánh giá Google Maps của các điểm dừng (ảnh chụp 15–17/10/2026)', author: 'Google Maps, nhóm 23GT2 chụp', url: 'https://drive.google.com/drive/folders/1NWvmOzGC2hI75cQB_T3VKSjq9AhjhwGR', license: 'Tư liệu tham khảo', usedIn: ['S5'] },
  // —— S3: ba phố nghề (thẻ lật ghi số [n] theo thứ tự danh sách này) ——
  { id: 'doc_23gt2', title: 'Tài liệu nghiên cứu nhóm 23GT2, mục 1A: Phố Hàng Bạc, Phố Hàng Đồng, Phố Hàng Mã', author: 'Nhóm 23GT2', url: 'https://drive.google.com/drive/folders/12XAYN7BbisnGwqDvagcMN4R9RcBZ8Neb', license: 'Nhóm tự biên soạn', usedIn: ['S3 · Hàng Bạc', 'S3 · Hàng Đồng', 'S3 · Hàng Mã'] },
  { id: 'wiki_hang_bac', title: 'Phố Hàng Bạc (đối chiếu: Lưu Xuân Tín, thợ bạc Châu Khê, Định Công)', author: 'Wikipedia tiếng Việt', url: 'https://vi.wikipedia.org/wiki/Ph%E1%BB%91_H%C3%A0ng_B%E1%BA%A1c', license: 'CC BY-SA 4.0', usedIn: ['S3 · Hàng Bạc'] },
  { id: 'wiki_hang_dong', title: 'Phố Hàng Đồng (đối chiếu: đồ đồng từ làng nghề Hè Nôm, Ngũ Xá; lư hương, mâm)', author: 'Wikipedia tiếng Việt', url: 'https://vi.wikipedia.org/wiki/Ph%E1%BB%91_H%C3%A0ng_%C4%90%E1%BB%93ng', license: 'CC BY-SA 4.0', usedIn: ['S3 · Hàng Đồng'] },
  { id: 'wiki_hang_ma', title: 'Phố Hàng Mã (đối chiếu: nghề làm đồ mã và đồ trang trí bằng giấy)', author: 'Wikipedia tiếng Việt', url: 'https://vi.wikipedia.org/wiki/Ph%E1%BB%91_H%C3%A0ng_M%C3%A3', license: 'CC BY-SA 4.0', usedIn: ['S3 · Hàng Mã'] },
  { id: 'yt_kim_ngan', title: 'Video: Tái hiện ký ức phường nghề phố cổ Hà Nội tại Đình Kim Ngân', author: 'Hanoi Review (YouTube)', url: 'https://youtu.be/mxDXnpcmIuE', license: 'Nhúng YouTube', usedIn: ['S3 · Hàng Bạc'] },
  { id: 'yt_hang_dong', title: 'Video: Nghề gò đồng ở phố Hàng Đồng', author: 'Nhịp sống Hà Nội (YouTube)', url: 'https://youtu.be/xzjcesOl__k', license: 'Nhúng YouTube', usedIn: ['S3 · Hàng Đồng'] },
  { id: 'yt_hang_ma', title: 'Video: Nhộn nhịp phố Hàng Mã', author: 'Nhịp sống Hà Nội (YouTube)', url: 'https://youtu.be/48uEBpOzpbY', license: 'Nhúng YouTube', usedIn: ['S3 · Hàng Mã'] },
  { id: 'img_kim_ngan', title: 'Ảnh: Kim Ngân Temple 3 (gian thờ Đình Kim Ngân, phố Hàng Bạc)', author: 'Christophe95 / Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Kim_Ng%C3%A2n_Temple_3.jpg', license: 'CC BY-SA 4.0', usedIn: ['S3 · Hàng Bạc'] },
  { id: 'img_hang_dong', title: 'Ảnh: Phố Hàng Đồng, Hà Nội 001', author: 'Phan Minh Tuấn / Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Ph%E1%BB%91_H%C3%A0ng_%C4%90%E1%BB%93ng,_H%C3%A0_N%E1%BB%99i_001.JPG', license: 'CC BY-SA 4.0', usedIn: ['S3 · Hàng Đồng'] },
  { id: 'img_hang_ma', title: 'Ảnh: Hàng Mã Street, Hanoi', author: 'Christophe95 / Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:H%C3%A0ng_M%C3%A3_Street,_Hanoi.jpg', license: 'CC BY-SA 4.0', usedIn: ['S3 · Hàng Mã'] },
  // —— các đoạn khác ——
  { id: 'yt_dem_pho_co', title: 'Video: Choáng ngợp ánh đèn phố cổ Hà Nội về đêm – Night in Hanoi', author: 'Hanoi Life (YouTube)', url: 'https://youtu.be/7rt3ZFYw7Qo', license: 'Nhúng YouTube', usedIn: ['S5 · Đêm trên phố cổ'] },
  { id: 'yt_nhip_song', title: 'Video: Sống ở phố Hàng Buồm', author: 'Nhịp sống Hà Nội (YouTube)', url: 'https://youtu.be/V4qPTJONmvY', license: 'Nhúng YouTube', usedIn: ['S4 · Đền Bạch Mã'] },
  { id: 'commons', title: 'Ảnh Cà phê Giảng, bún chả, Hội quán Quảng Đông, Đền Bạch Mã, 87 Mã Mây, Ô Quan Chưởng', author: 'Amenoc, Valentin Orange, NKSTTSSHNVN, Donald Trung, Christophe95 / Wikimedia Commons', url: 'https://commons.wikimedia.org/', license: 'CC0 / CC BY-SA 4.0', usedIn: ['S4', 'S5'] },
  { id: 'aporee', title: 'Âm thanh: phố Hàng Trống lúc nửa đêm', author: 'zarahinhanoi / Radio Aporee', url: 'https://archive.org/details/aporee_39166_44736', license: 'Public Domain Mark 1.0', usedIn: ['S1'] },
];
export const SOURCE_PLACEHOLDER = '[CHƯA CÓ NỘI DUNG]';
