# Kế hoạch cập nhật `web 3` theo tài liệu nhóm 23GT2 ("Ký hoạ phố nghề, giải mã Hà Thành")

> Nguồn duy nhất để nối lại công việc. Nguồn nội dung: `C:\Users\Admins\Downloads\23GT2-Công nghệ.docx`
> (đã chép vào `web 3/src/content/tour.ts`; KHÔNG thêm dữ kiện ngoài file Word).
> Thay thế mạch "Một ngày, ba lớp thời gian" (`docs/plans/web3-interactive-story.md`) bằng mạch mới.

## Mạch mới (giữ concept game pixel — mục 2.A của tài liệu)

| Đoạn | id | Nội dung | Component |
|---|---|---|---|
| S1 Hero | `hero` | H1 "Lịch trình trải nghiệm di sản thông minh", đoạn dẫn, 2 nút: Bắt đầu khám phá / Xem lịch trình gợi ý | `HeroSection` (sửa) |
| S2 Vấn đề | `problem` | Mock nhóm chat bối rối + 3 nỗi trăn trở | `ProblemSection` (mới) |
| S3 Giải pháp | `solution` | Lịch trình trọn gói + game giải đố; 3 câu hỏi thực tế (chơi thế nào / có vất vả / nhận gì) | `SolutionSection` (mới) |
| S4 Bản đồ + cách chơi | `tour` | Bản đồ minh họa 12 điểm đánh số, đường nét đứt, chạm điểm → panel giờ/địa chỉ/ghi chú/Google Maps; 4 bước Passport giải đố; nút Bắt đầu | `TourMapSection` (mới) |
| S5 Thẻ địa danh | `cards` | Carousel thẻ dọc 8 địa danh (mục 1A), nút trái/phải, vuốt | `PlaceCardsSection` (mới) |
| S6 CTA | `cta` | Đánh giá chạy trái→phải (placeholder, nhóm tự điền + ảnh), thông điệp, nút Bắt đầu game / Nhận lịch trình, nguồn | `ReviewsCtaSection` (mới) |

Bảng màu: đỏ son `#C0392B`, vàng đồng `#D4AC0D`, nền giấy dó `#FDFEFE`, rêu `#273746` (`PALETTE` trong `tour.ts`).

## Phân vai

- **Claude**: `tour.ts`, `sources.ts`, S1 `HeroSection`, S2, S3, S6.
- **Codex**: S4 `TourMapSection`, S5 `PlaceCardsSection`, `page.tsx`, `Header` nav, xóa section/content/test cũ không còn dùng, typecheck/lint/test/build.

## Task

| # | Task | Chủ | Trạng thái | Commit |
|---|---|---|---|---|
| U1 | Content `tour.ts` + `sources.ts` + file kế hoạch | Claude | DONE | 5afc40a |
| U2 | S1 Hero copy/CTA, S2 Problem, S3 Solution, S6 Reviews/CTA | Claude | DONE | 002f976 |
| U3 | S4 TourMap, S5 PlaceCards | Codex | DONE | 002f976 |
| U4 | `page.tsx` ghép S1–S6, Header nav, dọn code cũ, build/lint/typecheck/test xanh | Codex | DONE | 002f976 |
| U5 | Rà diff + kiểm bằng trình duyệt (desktop + mobile 390px) | Claude | DONE | 002f976 |

## Việc của nhóm (chưa làm được bằng code)

- Đánh giá thật + ảnh thành viên cho S6 (`REVIEWS` trong `tour.ts`).
- Điểm đánh giá Google, ảnh/3D món ăn cho từng điểm S4 (đang `[CHƯA CÓ NỘI DUNG]`).
- Kiểm nguồn các thẻ S5 (`verified: false`). Địa chỉ Đình Kim Ngân: OpenStreetMap ghi 42–44 Hàng Bạc, web dùng "42–44".
- Tài liệu ghi "đầu phao", "tào đống" (Hàng Mã) — nghi gõ nhầm, đã bỏ khỏi web; nhóm xác nhận từ đúng.
- Ảnh/video theo danh sách mục 2.B; URL game thật đặt ở `NEXT_PUBLIC_GAME_URL`.

## Ghi chú nghiệm thu (2026-10-26)

- `typecheck`, `lint`, `build` xanh; `test` không còn file test (đã xóa cùng logic story cũ, `--passWithNoTests`).
- Kiểm trình duyệt 390px: không tràn ngang; ảnh `docs/web3/qa/23gt2-mobile.png`. Chưa kiểm desktop/thiết bị thật.
- Font vẫn là VT323 (pixel) theo mục 2.A "concept trò chơi điện tử pixel"; tài liệu cũng gợi ý Playfair/Be Vietnam Pro — nhóm chọn.

## Đợt 2 — Media (ảnh, video, âm thanh) — bắt đầu 2026-10-26

Nguồn nhóm: 4 ảnh nhúng trong file Word (2 ảnh "mô phỏng trải nghiệm" AI Dreamina, bản đồ 36 phố phường của swift247.vn, bản đồ toidi.vn — không dùng), Drive "TƯ LIỆU" (16 tranh minh họa nhóm tự vẽ, ảnh tư liệu kèm nguồn, 8 ảnh chụp điểm Google Maps), 6 link YouTube (mục 2.B).
Bên ngoài: âm thanh phố cổ Radio Aporee (archive.org, Public Domain Mark), tiếng gò rèn Wikimedia Commons (CC BY-SA 4.0); ảnh các điểm còn thiếu lấy từ Wikimedia Commons (giấy phép CC ghi trong `media.ts`).
Manifest: `web 3/src/content/media.ts`; file: `web 3/public/media/**` (WebP ≤ 300 KB, MP3).

| # | Task | Chủ | Trạng thái | Commit |
|---|---|---|---|---|
| M1 | Schema `media.ts` + điểm Google vào `tour.ts` + mục kế hoạch này | Claude | DONE | c1eb2db |
| M2 | Tải/tối ưu ảnh nhóm + Commons, âm thanh; điền `IMAGES`/`AUDIO`/`STOP_MEDIA`/`CARD_MEDIA` | Claude | DONE | 2526f52 |
| M3 | Component `MediaImage`, `YouTubeEmbed` (facade, bấm mới tải iframe), `AudioButton`; gắn vào S1, S3, S4, S5; nguồn media trong `SourcesPanel` | Codex | DONE | 2526f52 |
| M4 | Build/lint/typecheck, kiểm trình duyệt mobile + desktop, cập nhật file này | Claude | DONE | 11c9f71 |
| M5 | Bản đồ S4 làm lại theo chuẩn bản đồ tuyến: nền SVG từ OpenStreetMap (`public/media/map/old-quarter.svg`, ODbL), tọa độ thật (Nominatim), `MAP_GEO` trong `tour.ts` | Claude | DONE | 11c9f71 |
| M6 | Lớp tương tác bản đồ: chặng có hướng, tô sáng chặng đang chọn, nút Toàn tuyến/Phố cổ, trước/sau, la bàn, thước 200 m, chú giải | Codex | DONE | 11c9f71 |

Ghi chú M2: điểm Google của quán cà phê trứng (17.238) và bún chả (5.330) suy từ nội dung ảnh chụp vì ô tìm kiếm trong ảnh còn ghi "Nhà cổ, 87 Mã Mây" — nhóm xác nhận. Điểm 3, 8, 9, 10, 12 chưa có ảnh chụp điểm Google.

Ghi chú M6: trên điện thoại (<640px) khung bản đồ dọc, camera bám điểm đang chọn ("Phóng to điểm đang chọn"); marker giữ ~30px trên màn hình ở mọi mức phóng. Ảnh kiểm: `docs/web3/qa/23gt2-map-desktop.jpg`.

## Đợt 3 — Giữ nguyên giao diện cũ, chỉ thay chữ + nội dung (yêu cầu người dùng 2026-10-26)

Người dùng: "muốn y chang cái cũ chỉ khác chữ và nội dung". Khôi phục toàn bộ `web 3/src` về `342bb3d` (mạch cũ: Hero, Bản đồ 3 lớp, Thẻ lật, So sánh + 5 thẻ, Đêm phố cổ + minigame, Sổ tay), giữ nguyên component/bố cục/tương tác; chỉ thay dữ liệu trong `src/content/*.ts`, chuỗi chữ cứng trong component, và nối media đã có ở `public/media/**`.

Ánh xạ nội dung 23GT2 → ô cũ:

| Ô cũ | Nội dung mới |
|---|---|
| Header "HANOI PIXEL QUEST / Một ngày, ba lớp thời gian" | "KÝ HOẠ PHỐ NGHỀ / Giải mã Hà Thành", nav theo tên đoạn mới |
| S1 Hero: H1, câu hỏi mở, 3 chip lớp, lời thoại Mèo, ScrollCue, AudioToggle, skyline 5 sprite | H1 "Lịch trình trải nghiệm di sản thông minh"; câu "Chơi hết mình, hiểu hết nấc…"; chip = 3 nhóm điểm; lời thoại = vấn đề (S2 23GT2) → đoạn dẫn → giải pháp (S3 23GT2); ScrollCue "Xem lịch trình gợi ý trong ngày"; audio phố Hàng Trống; sprite Cột Cờ → Hoàng Thành, Tháp Rùa → Hồ Gươm, 3 sprite còn lại chỉ trang trí |
| 3 lớp `co` / `a_au` / `nay` | Phố nghề / Di sản / Ăn uống & dạo phố (12 điểm của lịch trình) |
| S2 Bản đồ + dòng thời gian 4 mốc | Bản đồ tour mẫu 12 điểm; 4 mốc = Sáng / Trưa / Chiều / Tối của lịch trình |
| S3 3 thẻ lật lớp cổ | 3 phố nghề: Hàng Bạc (Đình Kim Ngân), Hàng Đồng, Hàng Mã |
| S4 2 cặp so sánh xưa↔nay + 5 thẻ Á–Âu | 2 cặp ảnh thật ↔ ký hoạ nhóm vẽ (Hàng Bạc, Tháp Rùa); 5 thẻ di sản trên tuyến |
| S5 3 món ăn + video phố đêm + minigame 3 kỷ vật | Cà phê trứng Giảng, Bún chả Ta, Cà phê Đinh; video YouTube "Sống ở phố Hàng Buồm"; 3 con dấu Passport |
| S6 Sổ tay ký ức + nguồn | Passport / bảng kết quả + câu kết "Đừng chỉ đi qua Hà Nội…" + nguồn |

| # | Task | Chủ | Trạng thái | Commit |
|---|---|---|---|---|
| R1 | Khôi phục `web 3/src` về 342bb3d, xóa file chỉ có ở bản mới (giữ `public/media`) | Claude | DONE | f7756ac |
| R2 | Viết lại `content/*.ts` (story, landmarks, foods, timeline, assets, sources) theo bảng trên | Claude | DONE | f7756ac |
| R3 | Chuỗi chữ cứng trong component + hiển thị asset `ready` (ảnh, audio, YouTube) | Codex | DONE | f7756ac |
| R4 | Build/lint/typecheck/test, so ảnh với `docs/web3/qa/t11-*`, commit | Claude | DONE | f7756ac |

## Đợt 4 — S3 thẻ vật phẩm pixel, đêm phố cổ (yêu cầu người dùng 2026-10-26)

Gốc: web 3 (bản giữ giao diện cũ). Người dùng duyệt mọi phần, chỉ sửa:

| # | Task | Trạng thái | Commit |
|---|---|---|---|
| D1 | S3 mặt trước = vật phẩm pixel của phố (`components/pixel/CraftItemSprites.tsx`: bạc/đe, lư hương/mâm đồng, đèn lồng/đèn ông sao) | DONE | f7756ac |
| D2 | S3 mặt sau = ảnh thật Commons (`commons/kim-ngan.webp`, `hang-dong.webp`, `hang-ma.webp`); `sourceIds` mỗi phố → số [n] trỏ vào danh sách Nguồn đánh số cuối trang | DONE | f7756ac |
| D3 | S5 đổi "Chiều muộn tới tối" → "Khám phá đêm phố cổ"; video "Sống ở Hàng Buồm" → "Đêm trên phố cổ" (Hanoi Life, `7rt3ZFYw7Qo`) | DONE | f7756ac |
| D4 | Chuyển sang Framer | TODO — chờ người dùng chọn cách (Code Component / Embed / dựng native) | |

Lệch dữ kiện cần nhóm xác nhận (Wikipedia tiếng Việt đối chiếu): Lưu Xuân Tín là Thượng thư Bộ **Lại** (tài liệu ghi Bộ Binh), làng Châu Khê thuộc **Hải Dương** cũ (tài liệu ghi Hưng Yên); Hàng Đồng: Wikipedia ghi đồ đồng từ **Hè Nôm** (Hưng Yên), Ngũ Xá, không nhắc tên cũ "Hàng Bát Đĩa".

## Đợt 5 — Dọn chữ thừa, S4 pixel xưa ↔ nay, sửa dữ kiện theo nguồn chính thống (2026-10-26)

| # | Task | Trạng thái | Commit |
|---|---|---|---|
| E1 | Bỏ dải chữ chuyển đoạn (S4, S5), nhãn kỹ thuật (mã ảnh/video, "Đang kiểm chứng"), tiền tố S1–S6 ở badge/menu/nguồn | DONE | 6216dcb |
| E2 | S4: `components/pixel/EraScenes.tsx` — Hàng Bạc cuối TK XIX ↔ nay, Tháp Rùa 1890–1896 (tượng "bà đầm xòe") ↔ nay; `ERA_COPY` trong `story.ts`; bỏ ảnh IMG_S4_* | DONE | 6216dcb |
| E3 | Sửa dữ kiện 12 điểm theo báo/cổng chính thống (Lưu Xuân Tín Bộ Lại, Châu Khê Hải Dương, Hàng Đồng Đại Bái/Cầu Nôm, Hoàng thành 2010, Ô Quan Chưởng 1817…); `sourceIds` → "Nguồn: [n]" trên thẻ; 17 nguồn mới trong `sources.ts`; `verified: true` | DONE | 6216dcb |

Chưa xác minh được (giữ nguyên hoặc đã bỏ): Google Maps điểm/khoảng cách (dữ liệu nhóm chụp 10/2026); "tiến sĩ giấy, mặt nạ bồi" (đã bỏ); "Hàng Bát Đĩa" (đã bỏ). Bưu ảnh Dieulefils 1903 trên Commons ghi là phố Lý Thường Kiệt nên không dùng.

## Đợt 6 — Mạch kể vấn đề → giải pháp → mời vào tour game (2026-10-26)

| # | Task | Trạng thái | Commit |
|---|---|---|---|
| F1 | Viết lại chữ `story.ts`: mở đầu = vấn đề; bản đồ / phố nghề / di sản / đêm phố cổ = Giải pháp 1–4 (miễn phí); minigame = chơi thử Passport | DONE | e30aa40 |
| F2 | Khối `CTA_COPY` cuối trang (tính năng tour game theo web 1: check-in ảnh, giải đố + gợi ý, hòm thưởng, kho báu) + nút mở web 1 tab mới (`GAME_URL` = `NEXT_PUBLIC_GAME_URL`, mặc định `http://localhost:3000`) | DONE | e30aa40 |
| F3 | Viết lại giọng kể "chúng tôi mang đến cho bạn…": bỏ nhãn "Giải pháp 1–4", mỗi đoạn "Qua phần này, bạn…", cuối trang "Ngoài ra… Tour Game Hà Nội" | DONE | 75b7763 |
| F4 | Bỏ nhãn trùng tiêu đề (Bản đồ, Phố nghề, Di sản; Đêm còn giờ 17:00 → 19:30); câu dẫn mỗi đoạn viết lại thành lời chuyển tiếp chung, không liệt kê chi tiết | DONE | 0126196 |
| F5 | Video đêm → "Dạo đêm Hà Nội" (Hanoi Review, HTV, `pxKSE9Vp694`); bỏ nút nghe âm thanh, thêm nhạc nền YouTube `QU_ZXKlBk9I` (`BackgroundMusic`, phát sau lần chạm đầu, nút bật/tắt, tự tắt khi phát video) | DONE | 42e4f39 |
| F6 | Framer: `framer/push.mjs` (Server API `framer-api`) tải media lên asset Framer, tạo code file `KyHoaPhoNghe.tsx`, thay instance trên trang chủ, publish. `framer/build.mjs` xuất 1 file HTML dự phòng. Token chỉ qua env, không lưu file | DONE | 42e4f39 |

Framer: project "Daring Daisy", trang chủ = code component `KyHoaPhoNghe.tsx` (thay `HanoiPixelQuest`, file cũ vẫn còn trong project). Site: https://daring-daisy-278589.framer.app — nút Tour Game hiện "Coming soon", không liên kết web 1 (yêu cầu người dùng 2026-10-27).
Google Analytics 4 `G-5F3XNW6QQ0` gắn vào Custom Code (cuối <head>) của site Framer qua `framer/analytics.mjs` (2026-10-27), đã thấy hit `g/collect`.
| F7 | Responsive mobile <640px (Codex): nút nhạc tròn 44px, toast gọn, hàng menu cuộn ngang trên mobile, caption xưa/nay 1 cột, pill S4 xuống dòng, bóng thoại nhỏ. Tag backup trước khi sửa: `web3-framer-v1` (2c3cf32) | DONE | 05c5a3c |
Framer có thêm breakpoint Tablet 810 / Phone 390 (`framer/breakpoints.mjs`) — trước đó chỉ có Desktop 1200 nên Framer xuất `viewport width=1200`, điện thoại thấy bản desktop thu nhỏ.
| F8 | Nhạc nền iPhone: iframe YouTube ẩn không phát có tiếng trên iOS Safari → đổi sang `<audio>` MP3 `public/media/audio/gymnopedie-1.mp3` (Satie, Robin Alciatore, Public domain, Commons), `play()` gọi trong cú chạm (click/touchend/keydown), thử lại nếu bị từ chối | DONE | (commit này) |
