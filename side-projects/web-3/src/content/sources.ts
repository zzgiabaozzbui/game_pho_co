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
  { id: 'hoang_thanh', title: 'Hoàng Thành Thăng Long', author: 'Trung tâm Bảo tồn Di sản Thăng Long – Hà Nội', url: 'https://hoangthanhthanglong.com', license: 'Tư liệu tham khảo', usedIn: ['Di sản'] },
  { id: 'van_mieu', title: 'Văn Miếu – Quốc Tử Giám', author: 'Trung tâm Hoạt động Văn hóa Khoa học Văn Miếu – Quốc Tử Giám', url: 'https://vanmieu.gov.vn/vi', license: 'Tư liệu tham khảo', usedIn: ['Nghiên cứu'] },
  { id: 'hoa_lo', title: 'Di tích Nhà tù Hỏa Lò', author: 'Di tích Nhà tù Hỏa Lò', url: 'https://hoalo.vn/', license: 'Tư liệu tham khảo', usedIn: ['Nghiên cứu'] },
  { id: 'ho_guom', title: 'Khám phá Hồ Hoàn Kiếm Hà Nội', author: 'Mia.vn', url: 'https://mia.vn/cam-nang-du-lich/kham-pha-ho-hoan-kiem-ha-noi-15046', license: 'Tư liệu tham khảo', usedIn: ['Di sản', 'Đêm phố cổ'] },
  { id: 'vietnam_travel', title: 'Khám phá Khu Phố Cổ theo cách của bạn', author: 'Du lịch Việt Nam', url: 'https://vietnam.travel/node/915', license: 'Tư liệu tham khảo', usedIn: ['Mở đầu'] },
  { id: 'unesco_cipher', title: 'School tourism project: cultural history game "Cipher artifacts"', author: 'UNESCO', url: 'https://www.unesco.org/creativity/en/policy-monitoring-platform/school-tourism-project-cultural-history-game-cipher-artifacts', license: 'Tư liệu tham khảo', usedIn: ['Đêm phố cổ'] },
  { id: 'team_art', title: 'Ký hoạ phố nghề và ảnh mô phỏng Passport', author: 'Nhóm 23GT2', url: 'https://drive.google.com/drive/folders/12XAYN7BbisnGwqDvagcMN4R9RcBZ8Neb', license: 'Nhóm tự vẽ / tạo bằng AI (Dreamina)', usedIn: ['Phố nghề', 'Di sản', 'Passport'] },
  { id: 'google_maps', title: 'Điểm đánh giá Google Maps của các điểm dừng (ảnh chụp 15–17/10/2026)', author: 'Google Maps, nhóm 23GT2 chụp', url: 'https://drive.google.com/drive/folders/1NWvmOzGC2hI75cQB_T3VKSjq9AhjhwGR', license: 'Tư liệu tham khảo', usedIn: ['Đêm phố cổ'] },
  // —— Thẻ trên trang ghi "Nguồn: [n]" theo thứ tự danh sách này ——
  { id: 'doc_23gt2', title: 'Tài liệu nghiên cứu nhóm 23GT2, mục 1A: Phố Hàng Bạc, Phố Hàng Đồng, Phố Hàng Mã', author: 'Nhóm 23GT2', url: 'https://drive.google.com/drive/folders/12XAYN7BbisnGwqDvagcMN4R9RcBZ8Neb', license: 'Nhóm tự biên soạn', usedIn: ['Phố nghề · Hàng Bạc', 'Phố nghề · Hàng Đồng', 'Phố nghề · Hàng Mã'] },
  { id: 'yt_kim_ngan', title: 'Video: Tái hiện ký ức phường nghề phố cổ Hà Nội tại Đình Kim Ngân', author: 'Hanoi Review (YouTube)', url: 'https://youtu.be/mxDXnpcmIuE', license: 'Nhúng YouTube', usedIn: ['Phố nghề · Hàng Bạc'] },
  { id: 'yt_hang_dong', title: 'Video: Nghề gò đồng ở phố Hàng Đồng', author: 'Nhịp sống Hà Nội (YouTube)', url: 'https://youtu.be/xzjcesOl__k', license: 'Nhúng YouTube', usedIn: ['Phố nghề · Hàng Đồng'] },
  { id: 'yt_hang_ma', title: 'Video: Nhộn nhịp phố Hàng Mã', author: 'Nhịp sống Hà Nội (YouTube)', url: 'https://youtu.be/48uEBpOzpbY', license: 'Nhúng YouTube', usedIn: ['Phố nghề · Hàng Mã'] },
  { id: 'img_kim_ngan', title: 'Ảnh: Kim Ngân Temple 3 (gian thờ Đình Kim Ngân, phố Hàng Bạc)', author: 'Christophe95 / Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Kim_Ng%C3%A2n_Temple_3.jpg', license: 'CC BY-SA 4.0', usedIn: ['Phố nghề · Hàng Bạc'] },
  { id: 'img_hang_dong', title: 'Ảnh: Phố Hàng Đồng, Hà Nội 001', author: 'Phan Minh Tuấn / Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Ph%E1%BB%91_H%C3%A0ng_%C4%90%E1%BB%93ng,_H%C3%A0_N%E1%BB%99i_001.JPG', license: 'CC BY-SA 4.0', usedIn: ['Phố nghề · Hàng Đồng'] },
  { id: 'img_hang_ma', title: 'Ảnh: Hàng Mã Street, Hanoi', author: 'Christophe95 / Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:H%C3%A0ng_M%C3%A3_Street,_Hanoi.jpg', license: 'CC BY-SA 4.0', usedIn: ['Phố nghề · Hàng Mã'] },
  { id: 'hnm_kim_ngan', title: 'Đình Kim Ngân và câu chuyện những người thợ kim hoàn phố cổ Hà Thành', author: 'Báo Hà Nội Mới', url: 'https://hanoimoi.vn/dinh-kim-ngan-va-cau-chuyen-nhung-nguoi-tho-kim-hoan-pho-co-ha-thanh-416838.html', license: 'Tư liệu tham khảo', usedIn: ['Phố nghề · Hàng Bạc'] },
  { id: 'nd_hang_bac', title: 'Phố Hàng Bạc', author: 'Báo Nhân Dân', url: 'https://nhandan.vn/ocop/pho-hang-bac-post367183.html', license: 'Tư liệu tham khảo', usedIn: ['Phố nghề · Hàng Bạc', 'Di sản · Hàng Bạc xưa và nay'] },
  { id: 'vnp_kim_ngan', title: 'Khánh thành đình thờ ông tổ bách nghệ ở Hà Nội', author: 'VietnamPlus (TTXVN)', url: 'https://www.vietnamplus.vn/khanh-thanh-dinh-tho-ong-to-bach-nghe-o-ha-noi-post85332.vnp', license: 'Tư liệu tham khảo', usedIn: ['Phố nghề · Hàng Bạc'] },
  { id: 'vnp_hang_dong', title: 'Hàng Đồng – phố nghề còn lại của đất Kẻ Chợ xưa', author: 'VietnamPlus (TTXVN)', url: 'https://www.vietnamplus.vn/hang-dong-pho-nghe-con-lai-cua-dat-ke-cho-xua-post24792.vnp', license: 'Tư liệu tham khảo', usedIn: ['Phố nghề · Hàng Đồng'] },
  { id: 'vne_hang_ma', title: 'Hàng Mã – phố trang trí của người Hà Nội', author: 'VnExpress', url: 'https://vnexpress.net/hang-ma-pho-trang-tri-cua-nguoi-ha-noi-2887512.html', license: 'Tư liệu tham khảo', usedIn: ['Phố nghề · Hàng Mã'] },
  { id: 'zn_hang_bac', title: 'Phố "sang" nhất Thủ đô', author: 'ZNews', url: 'https://znews.vn/pho-sang-nhat-thu-do-post1096775.html', license: 'Tư liệu tham khảo', usedIn: ['Di sản · Hàng Bạc xưa và nay'] },
  { id: 'nd_thap_rua', title: 'Hà Nội từng có tượng thần Tự do trên nóc Tháp Rùa', author: 'Báo Nhân Dân', url: 'https://nhandan.vn/ha-noi-tung-co-tuong-than-tu-do-tren-noc-thap-rua-post409027.html', license: 'Tư liệu tham khảo', usedIn: ['Di sản · Tháp Rùa xưa và nay'] },
  { id: 'vne_thap_rua', title: 'Hà Nội mờ ảo trong sương mù', author: 'VnExpress', url: 'https://vnexpress.net/ha-noi-mo-ao-trong-suong-mu-3897367.html', license: 'Tư liệu tham khảo', usedIn: ['Di sản · Tháp Rùa xưa và nay'] },
  { id: 'nd_hoang_thanh', title: 'Hoàng thành Thăng Long', author: 'Báo Nhân Dân', url: 'https://nhandan.vn/special/hoang-thanh-Thang-Long/index.html', license: 'Tư liệu tham khảo', usedIn: ['Di sản · Hoàng Thành'] },
  { id: 'laocai_di_tich', title: 'Hai điểm di tích trên phố cổ Hà Nội thu phí tham quan từ ngày 2/1/2025', author: 'Báo Lào Cai', url: 'https://baolaocai.vn/hai-diem-di-tich-tren-pho-co-ha-noi-thu-phi-tham-quan-tu-ngay-212025-post395579.html', license: 'Tư liệu tham khảo', usedIn: ['Di sản · Hội quán Quảng Đông', 'Di sản · 87 Mã Mây'] },
  { id: 'wiki_hang_buom', title: 'Phố Hàng Buồm', author: 'Wikipedia tiếng Việt', url: 'https://vi.wikipedia.org/wiki/H%C3%A0ng_Bu%E1%BB%93m', license: 'CC BY-SA 4.0', usedIn: ['Di sản · Hội quán Quảng Đông'] },
  { id: 'dbnd_bach_ma', title: 'Đền Bạch Mã', author: 'Báo Đại biểu Nhân dân', url: 'https://daibieunhandan.vn/den-bach-ma-ptag.html', license: 'Tư liệu tham khảo', usedIn: ['Di sản · Đền Bạch Mã'] },
  { id: 'vne_ma_may', title: 'Mã Mây – phố nằm trong phố', author: 'VnExpress', url: 'https://vnexpress.net/ma-may-pho-nam-trong-pho-2900551.html', license: 'Tư liệu tham khảo', usedIn: ['Di sản · 87 Mã Mây'] },
  { id: 'vne_o_quan_chuong', title: 'Ô Quan Chưởng được trát phần', author: 'VnExpress', url: 'https://vnexpress.net/o-quan-chuong-duoc-trat-phan-2179172.html', license: 'Tư liệu tham khảo', usedIn: ['Di sản · Ô Quan Chưởng'] },
  { id: 'hn_ho_guom', title: 'Những công trình lịch sử văn hóa tiêu biểu khu vực Hồ Hoàn Kiếm', author: 'Cổng thông tin điện tử Hà Nội', url: 'https://cmshn.hanoi.gov.vn/van-hien-thang-long/nhung-cong-trinh-lich-su-van-hoa-tieu-bieu-khu-vuc-ho-hoan-kiem-42729816.htm', license: 'Tư liệu tham khảo', usedIn: ['Ăn uống & dạo phố · Hồ Gươm'] },
  { id: 'mia_giang', title: 'Cà phê Giảng và câu chuyện thương hiệu vượt qua bao thăng trầm', author: 'Mia.vn', url: 'https://mia.vn/cam-nang-du-lich/ca-phe-giang-va-cau-chuyen-thuong-hieu-vuot-qua-bao-thang-tram-3109', license: 'Tư liệu tham khảo', usedIn: ['Đêm phố cổ · Giảng Cà Phê'] },
  { id: 'mia_dinh', title: 'Cafe Đinh Hà Nội', author: 'Mia.vn', url: 'https://mia.vn/cam-nang-du-lich/cafe-dinh-ha-noi-21463', license: 'Tư liệu tham khảo', usedIn: ['Đêm phố cổ · Cà Phê Đinh'] },
  { id: 'wiki_lang_bac', title: 'Lăng Chủ tịch Hồ Chí Minh', author: 'Wikipedia tiếng Việt', url: 'https://vi.wikipedia.org/wiki/L%C4%83ng_Ch%E1%BB%A7_t%E1%BB%8Bch_H%E1%BB%93_Ch%C3%AD_Minh', license: 'CC BY-SA 4.0', usedIn: ['Mở đầu · Lăng Bác'] },
  { id: 'wiki_nha_tho_lon', title: 'Nhà thờ Lớn Hà Nội', author: 'Wikipedia tiếng Việt', url: 'https://vi.wikipedia.org/wiki/Nh%C3%A0_th%E1%BB%9D_L%E1%BB%9Bn_H%C3%A0_N%E1%BB%99i', license: 'CC BY-SA 4.0', usedIn: ['Mở đầu · Nhà thờ Lớn'] },
  { id: 'wiki_trang_tien', title: 'Tràng Tiền Plaza', author: 'Wikipedia tiếng Việt', url: 'https://vi.wikipedia.org/wiki/Tr%C3%A0ng_Ti%E1%BB%81n_Plaza', license: 'CC BY-SA 4.0', usedIn: ['Mở đầu · Tràng Tiền Plaza'] },
  // —— các đoạn khác ——
  { id: 'yt_dem_pho_co', title: 'Video: Trải nghiệm “Dạo đêm Hà Nội”', author: 'Hanoi Review | HTV – Đài Hà Nội (YouTube)', url: 'https://youtu.be/pxKSE9Vp694', license: 'Nhúng YouTube', usedIn: ['Đêm phố cổ · Video'] },
  { id: 'yt_nhip_song', title: 'Video: Sống ở phố Hàng Buồm', author: 'Nhịp sống Hà Nội (YouTube)', url: 'https://youtu.be/V4qPTJONmvY', license: 'Nhúng YouTube', usedIn: ['Di sản · Đền Bạch Mã'] },
  { id: 'commons', title: 'Ảnh Cà phê Giảng, bún chả, Hội quán Quảng Đông, Đền Bạch Mã, 87 Mã Mây, Ô Quan Chưởng', author: 'Amenoc, Valentin Orange, NKSTTSSHNVN, Donald Trung, Christophe95 / Wikimedia Commons', url: 'https://commons.wikimedia.org/', license: 'CC0 / CC BY-SA 4.0', usedIn: ['Di sản', 'Đêm phố cổ'] },
  { id: 'nhac_nen', title: 'Nhạc nền: Erik Satie – Gymnopédies, số 1 «Lent et douloureux»', author: 'Robin Alciatore / Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:Erik_Satie_-_gymnopedies_-_la_1_ere._lent_et_douloureux.ogg', license: 'Public domain', usedIn: ['Nhạc nền toàn trang'] },
];
export const SOURCE_PLACEHOLDER = '[CHƯA CÓ NỘI DUNG]';
