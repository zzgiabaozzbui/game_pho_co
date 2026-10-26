# Kế hoạch hoàn thiện `web 3` — Interactive Story T04 "Một ngày, ba lớp thời gian"

> File này là **nguồn duy nhất** để nối lại công việc: phiên mới chỉ cần đọc file này, không cần lịch sử chat.
> Người thực thi: **Codex** và **Antigravity**, cùng một checkout. Mỗi agent chỉ sửa các file mình sở hữu (cột *File*).
> Xong mỗi task: cập nhật cột *Trạng thái* và *Commit* trong bảng dưới, rồi commit file này cùng code của task.

## 0. Bối cảnh (đọc trước khi làm)

- Đây là bài tập môn **LEM3025 — T04 Interactive Story Telling**. Người dùng sẽ thuyết trình sản phẩm trước giảng viên.
- Tài liệu tham chiếu, bắt buộc đọc:
  - [`docs/T04-interactive-story-tom-tat.md`](../T04-interactive-story-tom-tat.md): yêu cầu môn, bài nộp, tiêu chí.
  - [`docs/T04-P02-P03-web2.md`](../T04-P02-P03-web2.md): **thông điệp + mạch S1–S6 + bản đồ câu chuyện 5 cột**. Đây là spec nội dung của web 3.
- `web 3/` được clone từ `web 2/` (2026-10-25). Lúc clone, toàn bộ trang nằm trong một file `web 3/src/app/page.jsx` (~2.800 dòng): pixel-art SVG, 6 section, state lưu localStorage.
- **KHÔNG sửa** `web 2/`, `web/` (app game chính) hoặc `web/src/app/web-2/`.
- Stack: **Next.js 16.3** (App Router, Turbopack), React 19, Tailwind v4. Next 16 có breaking changes: đọc `web 3/node_modules/next/dist/docs/` trước khi dùng API lạ (ví dụ `params` là Promise).
- Lệnh (chạy trong `web 3/`): `npm install` · `npm run dev` (port **3003**) · `npm run build` · `npm run start`. T1 sẽ thêm `typecheck`, `lint`, `test`.
- Máy Windows. Đường dẫn có dấu cách nên luôn đặt trong ngoặc kép: `cd "web 3"`.

## 1. Mục tiêu sản phẩm

Biến trang hiện tại từ "website giới thiệu nhiều tính năng" thành **một câu chuyện tương tác**:

- **Thông điệp:** người xem cảm nhận mỗi góc phố Hà Nội là nhiều lớp thời gian chồng lên nhau (Thăng Long cổ → giao thoa Á–Âu → hôm nay), qua một ngày dạo phố từ ban mai đến đêm cùng Phượt thủ và Mèo.
- **Mạch kể:** S1 Mở (ban mai) → S2 Bối cảnh (bản đồ 3 lớp + dòng thời gian) → S3 Lớp Thăng Long cổ → S4 Lớp Á–Âu (so sánh ảnh xưa/nay) → S5 Đêm phố cổ (minigame nhặt 3 kỷ vật + ẩm thực + video) → S6 Sổ tay ký ức thành dòng thời gian + nguồn.

**Tiêu chí "xong" của toàn dự án (Definition of Done):**

1. Đạt mọi dòng của bảng yêu cầu tối thiểu T04:
   - 6 đoạn, trải nghiệm hết trong 3–5 phút.
   - Chữ + ảnh thật + video + audio + đồ họa.
   - Ít nhất 4 hành động chủ động, trong đó có tương tác đổi trạng thái.
2. Chạy mượt trên desktop và trên điện thoại thật (iOS Safari + Android Chrome):
   - Không tràn ngang.
   - Vùng chạm ≥ 44px.
   - Không tương tác nào chỉ dùng được bằng hover.
3. Đã xuất bản lên một URL công khai; có video dự phòng chạy offline.
4. Lighthouse mobile: Performance ≥ 80, Accessibility ≥ 90. Có `prefers-reduced-motion`.
5. Mọi dữ kiện lịch sử đều có nguồn trong bảng nguồn (S6). Dữ kiện chưa có nguồn hiển thị `[CHƯA CÓ NỘI DUNG]`, không được bịa.
6. `npm run build`, `typecheck`, `lint`, `test` đều xanh.
7. Có bộ tài liệu thuyết trình (mục 6).

## 2. Quy tắc bắt buộc cho agent

- **CONTENT LOCK:**
  - Không tự tạo tên người, số liệu, ngày tháng, trích dẫn hay nguồn.
  - Mọi chữ hiển thị nằm trong `src/content/*.ts`.
  - Dữ kiện có `verified: false` thì hiển thị bình thường nhưng có badge "đang kiểm chứng" ở chế độ dev, và phải nằm trong danh sách mục 5.
  - Thiếu nội dung thì ghi `[CHƯA CÓ NỘI DUNG]`.
- **Asset chưa có thì dùng placeholder.** Ảnh, video, audio thật do nhóm người dùng tự sản xuất. Component phải render placeholder có nhãn (ví dụ "ẢNH S3_01 — chờ nhóm chụp") khi file thiếu; build không được fail vì thiếu asset. Danh sách asset nằm ở `src/content/assets.ts` (mục 4).
- **Một task = một commit** (hoặc vài commit nhỏ), message dạng `feat(web3): T7 hero intro animation`.
  - Chỉ `git add` các file mình sở hữu.
  - Không `git add -A`: repo có nhiều file untracked của người dùng.
- Nếu task chạm vào file của agent kia, **dừng lại** và ghi vào mục 7 "Vướng mắc", không tự sửa.
- Tương tác phải có chức năng kể chuyện. Hiệu ứng nào bỏ đi mà người xem vẫn hiểu như cũ thì giảm hoặc bỏ.
- Nhãn hành động phải rõ ("LẬT THẺ ĐỂ ĐỌC CHUYỆN"), không viết "Click here".
- Có fallback: tương tác nào lỗi trên điện thoại thì đổi sang dạng tĩnh (ví dụ: so sánh ảnh → hai ảnh xếp dọc).
- Hiệu năng: ảnh WebP ≤ 300KB, video MP4 H.264 ≤ 8MB có `poster` + `playsInline` + `muted` khi tự chạy. Audio chỉ phát khi người xem bấm.

## 3. Phân vai

| Agent | Mạnh ở | Sở hữu |
|---|---|---|
| **Codex** | Refactor, logic/state, dữ liệu, test, build, deploy | `src/content/**`, `src/lib/**`, `src/components/sections/MapSection*`, `GameSection*`, `MemorySection*`, `SourcesPanel*`, cấu hình (`package.json`, `tsconfig`, eslint, vitest), `.gitignore` |
| **Antigravity** | Thiết kế hình ảnh, animation, kiểm bằng trình duyệt, chụp màn hình, responsive | `src/components/sections/HeroSection*`, `LayerDeckSection*`, `NightSection*`, `src/components/ui/**` (ImageCompare, VideoBlock, AudioToggle, ScrollCue…), `src/components/pixel/**`, `src/styles/**`, `public/assets/**` (placeholder), `docs/web3/qa/**`, `docs/web3/presentation/**` |
| **Người dùng / nhóm** | Tư liệu thật, nguồn, quyết định, thử với người thật | Task H1–H6 |

File dùng chung `src/app/page.tsx` (thứ tự section) **chỉ Codex sửa**. Antigravity cần đổi gì ở file này thì ghi vào mục 7.

## 4. Kiến trúc đích (sau T2)

```
web 3/src/
  app/layout.tsx, page.tsx        # page.tsx chỉ ghép S1–S6 theo thứ tự
  content/
    landmarks.ts                  # 10 địa danh + field layer: 'co' | 'a_au' | 'nay', verified, sourceIds
    foods.ts                      # rút còn 3 món: pho_bo, cha_ca, ca_phe_trung (bỏ priceTag)
    story.ts                      # toàn bộ chữ S1–S6: headline, lead, chỉ dẫn, câu kết, lời thoại Mèo
    timeline.ts                   # các mốc của dòng thời gian S2
    sources.ts                    # bảng nguồn (id, title, author, url, license, usedIn)
    assets.ts                     # asset manifest: id, path, section, kind, status
  lib/
    quest-store.tsx               # context + localStorage (key v4), có reset
    story-progress.ts             # hook theo dõi section đang xem (IntersectionObserver) → time-of-day
    layers.ts                     # hàm thuần: lọc địa danh theo lớp, tính tiến độ (có test)
  components/
    pixel/                        # các sprite SVG tách từ page.jsx cũ
    ui/                           # ImageCompare, VideoBlock, AudioToggle, ScrollCue, Placeholder, Modal
    sections/                     # HeroSection, MapSection, LayerDeckSection, NightSection, GameSection, MemorySection, SourcesPanel
public/assets/s1..s6/             # asset thật/placeholder, tên file theo ID trong assets.ts
```

**Asset manifest ban đầu** (status `missing` cho tới khi nhóm nộp file):

| ID | Đoạn | Loại | Mô tả |
|---|---|---|---|
| AUD_S1_01 | S1 | audio 10–15s | Tiếng sáng sớm Hồ Gươm (nhóm tự thu) |
| IMG_S3_01..03 | S3 | ảnh | Đền Bạch Mã, Cột Cờ, Cầu Thê Húc (nhóm tự chụp) |
| IMG_S4_01_old / _new | S4 | cặp ảnh cùng góc | Nhà Thờ Lớn xưa (nguồn CC/public domain) / nay (nhóm chụp) |
| IMG_S4_02_old / _new | S4 | cặp ảnh cùng góc | Tràng Tiền (Godard) xưa / nay |
| VID_S5_01 | S5 | video 30–45s + phụ đề | Phố đêm Tạ Hiện (nhóm tự quay) |
| IMG_S6_01 | S6 | ảnh | Ảnh kết (nhóm tự chụp) |

## 5. Dữ kiện cần kiểm nguồn (verified = false cho tới khi H2 xong)

Cột Cờ 1805–1812 · Nhà Thờ Lớn khánh thành 1886 · Tháp Rùa cuối thế kỷ 19 · nhà Godard 1901 · Chợ Đồng Xuân 1889 · Cầu Thê Húc 1865 do Nguyễn Văn Siêu · Đền Bạch Mã thế kỷ 9 & truyền thuyết ngựa trắng · "14 nhà cổ" và 87 Mã Mây · cà phê trứng của cụ Nguyễn Văn Giảng (thập niên 1940) · Lăng Chủ tịch HCM khánh thành 1975 (nếu giữ, xem H3) · các mốc dòng thời gian S2 (1010, 1805, 1886–1901, nay).

## 6. Bảng task

Trạng thái: `TODO` / `DOING` / `DONE`. Task cùng giai đoạn mà khác chủ sở hữu thì chạy song song được.

| # | Task | Chủ | Phụ thuộc | Trạng thái | Commit |
|---|---|---|---|---|---|
| T1 | Baseline: commit `web 3/` nguyên trạng; thêm `/web 3/.next/` vào `.gitignore`; `npm install`; sửa `name` trong package-lock; thêm script `typecheck` (`tsc --noEmit`), `lint` (eslint flat config next), `test` (vitest) | Codex | — | DONE | 494becb, c2a0806 |
| T2 | Tách `page.jsx` thành cấu trúc mục 4, chuyển sang `.tsx`. **Giữ nguyên giao diện và hành vi** (so screenshot trước/sau) | Codex | T1 | DONE | 254f77a |
| T3 | Data model: thêm `layer`/`verified`/`sourceIds`, `story.ts` (chữ S1–S6 lấy từ P03), `timeline.ts`, `sources.ts` (khung rỗng + placeholder), `assets.ts`; rút ẩm thực còn 3 món, bỏ giá | Codex | T2 | DONE | 254f77a |
| T4 | Sắp lại thứ tự S1→S6 trong `page.tsx`; `story-progress.ts`: cuộn tới S5 thì tự chuyển đêm, cuộn lên thì về ngày (nút ngày/đêm vẫn giữ để ghi đè); thanh tiến độ "Sáng · Trưa · Chiều · Đêm" ở header | Codex | T3 | DONE | 254f77a |
| T5 | **S2 Map:** 3 nút lớp (Thăng Long cổ / Á–Âu / Hôm nay) lọc và tô sáng marker (tương tác đổi trạng thái); chú giải màu; dòng thời gian 4 mốc chạm được; trên điện thoại kéo/thu phóng bằng touch, nút lớp to | Codex | T4 | DONE | cd1800e |
| T6 | **S5 Game + S6 Memory + Sources:** 3 kỷ vật minigame = 3 lớp; sổ tay xếp kỷ vật theo dòng thời gian; câu kết; `SourcesPanel` mở/đóng; nút "Dạo lại từ đầu"; test vitest cho `layers.ts` và store | Codex | T4 | DONE | cd1800e |
| T7 | **S1 Hero:** intro ban mai (mặt trời lên, sương tan), Mèo dẫn chuyện với lời thoại mới, câu hỏi mở, `ScrollCue` "Cuộn để bắt đầu ngày dạo phố", `AudioToggle` cho AUD_S1_01 | Antigravity | T4 | DONE | 27ab10d |
| T8 | **S3/S4 LayerDeck:** S3 thẻ lật 3D (lớp cổ, kèm ảnh thật/placeholder); S4 bố cục khác S3 với `ImageCompare` kéo xưa↔nay (chuột + touch + bàn phím; fallback xếp dọc) và thẻ 5 địa danh Á–Âu | Antigravity | T4 | DONE | 7465895 |
| T9 | **S5 Night (khung không khí):** chuyển cảnh hoàng hôn → đêm, đèn lồng/cửa sổ sáng dần, `VideoBlock` VID_S5_01 (poster, phụ đề, nút phát rõ), khối 3 món ăn gắn câu chuyện phố. Khung bao quanh GameSection, không sửa logic game | Antigravity | T4 | DONE | 241b4e3 |
| T10 | **Motion system:** token thời lượng/easing trong `src/styles`; reveal khi vào viewport cho mọi section; chuyển cảnh giữa các lớp; `prefers-reduced-motion` tắt mọi chuyển động không thiết yếu; kiểm không còn hiệu ứng lặp vô ích | Antigravity | T7, T8, T9 | DONE | 43f95dd |
| T11 | **QA trình duyệt:** chạy 360×800, 390×844, 768×1024, 1440×900; chụp màn hình mỗi section vào `docs/web3/qa/`; Lighthouse mobile; lập danh sách lỗi P0/P1/P2 vào `docs/web3/qa/issues.md` (P0 của Codex ghi tên file) | Antigravity | T5, T6, T10 | DONE | 66a8bd1 |
| T12 | **Sửa P0/P1** theo `issues.md`, mỗi agent sửa file của mình; chạy lại build/typecheck/lint/test | Cả hai | T11 | DONE | 1d6b1e3, 6862eb8 |
| T13 | **Deploy:** cấu hình build sạch cho Vercel (hoặc `output: 'standalone'` + Dockerfile nếu người dùng chọn Docker); viết `docs/web3/deploy.md` gồm các bước người dùng tự bấm. **Không tự đăng nhập hay publish thay người dùng** | Codex | T12 | DONE | 166e7be; cập nhật cuối chưa commit |
| T14 | **Bộ thuyết trình** `docs/web3/presentation/`: kịch bản 7–10 phút (mục 6.1), đường demo từng bước, ảnh chụp từng section, bảng "yêu cầu T04 → bằng chứng trong web", câu hỏi thầy có thể hỏi kèm câu trả lời, phương án dự phòng (video offline, ảnh chụp) | Codex | T12 | DONE | 6862eb8 |
| T15 | Cập nhật `docs/T04-P02-P03-web2.md` → `docs/web3/P02-P03.md` khớp bản cuối (spec phải theo code); điền P07 checklist | Codex | T12 | DONE | 166e7be; cập nhật cuối chưa commit |
| H1 | Nhóm quay/chụp/thu toàn bộ asset mục 4, đặt đúng tên vào `public/assets/sX/`, đổi status trong `assets.ts` | Người dùng | T3 | TODO | |
| H2 | Tìm nguồn cho từng dữ kiện mục 5 → điền `sources.ts` + phiếu P05, đặt `verified: true` | Người dùng | T3 | TODO | |
| H3 | Quyết định: giữ Lăng Bác làm mốc 1945/1975 ở S2 hay bỏ khỏi tuyến | Người dùng | — | TODO | |
| H4 | Hỏi giảng viên có chấp nhận web tự code (Next.js) thay Canva/Framer/Vev không | Người dùng | — | TODO | |
| H5 | Thử với ≥ 2 người ngoài nhóm (phiếu P06), thử trên điện thoại thật; chuyển lỗi vào `issues.md` | Người dùng | T13 | TODO | |
| H6 | Quay video trải nghiệm cuối 2–4 phút; lập thư mục nộp 01_Web … 05_Video | Người dùng | H5 | TODO | |

### 6.1 Khung kịch bản thuyết trình (T14 hoàn thiện)

1. **Vấn đề (30s):** du khách trẻ biết Hà Nội qua vài biểu tượng nhưng không thấy các lớp lịch sử.
2. **Thông điệp + người xem (30s).**
3. **Mạch S1–S6 và bản đồ câu chuyện (1 phút):** chiếu bảng 5 cột.
4. **Demo trực tiếp (3–4 phút):** đi S1→S6 trên điện thoại chiếu màn hình hoặc trên desktop, dừng ở 4 điểm tương tác (lọc lớp, lật thẻ, so sánh xưa/nay, nhặt kỷ vật).
5. **Lựa chọn công nghệ (1 phút):**
   - Vì sao mỗi tương tác phục vụ câu chuyện.
   - Đặc trưng cấp độ: tương tác đổi trạng thái.
   - Chuyển ngày/đêm theo cuộn.
6. **Kiểm thử (1 phút):** 2 người ngoài nhóm nói gì, nhóm đã sửa gì (P0/P1).
7. **Tư liệu & nguồn, phân công, bài học (1 phút).**

## 7. Vướng mắc / ghi chú giữa các agent

_(Ghi theo dạng: ngày · agent · task · vấn đề · cần ai quyết định)_

- 2026-10-25 · Claude · T1 · `npm install` trong sandbox của Codex quá chậm (>30 phút), nên T1 được làm xong ngoài sandbox. **Đừng chạy lại `npm install` trong sandbox.** `web 3/node_modules` đã đủ (gồm eslint, vitest). Chỉ cài thêm gói khi thật cần, và ghi lý do vào đây.
- 2026-10-25 · Claude · T1 · Lint tắt `react-hooks/set-state-in-effect` (theo quy ước của `web/`: sync localStorage sau hydration là có chủ ý). `test` chạy với `--passWithNoTests` cho tới khi có test đầu tiên (T6).
- 2026-10-25 - Codex - T2 - typecheck, lint, test passed. next build compiled, then Next TypeScript process failed with spawn EPERM. next dev failed with the same sandbox error; browser screenshot comparison remains pending in an environment that permits spawn.
- 2026-10-25 - Codex - T2 - git add failed: .git/index.lock Permission denied. No retry or sandbox workaround; T2 remains uncommitted.
- 2026-10-25 - Codex - T3 - Data model, story, timeline, source and asset manifests, and three-dish list are in place. The removed prices remain as empty priceTag fields because deleting price markup requires NightSection.tsx (Antigravity-owned in section 3). Existing subtitle/category UI also needs coordination. Historical fact badges cannot be completed across Antigravity-owned Hero/Deck/Modal without an ownership decision. typecheck/lint pass; Vitest worker and Next build TypeScript process fail with spawn EPERM.
- 2026-10-25 - Codex - T4 - Section order, S4 placeholder and scroll-driven day/night logic are in place. Progress bar is rendered immediately below Header from page.tsx; placing it inside Header.tsx requires editing Antigravity-owned ui/**. typecheck/lint pass; Vitest worker and Next build TypeScript process fail with spawn EPERM. Awaiting owner decision for NightSection.tsx and Header.tsx.

- 2026-10-25 · Claude · T2–T4 · Codex sandbox chặn `git` (index.lock) và `spawn` (vitest worker, `next build`/`dev`). Claude đã chạy kiểm tra ngoài sandbox: typecheck/lint (1 warning cũ)/test (2 passed)/build đều xanh. Đã thêm `vitest.config.mts` (alias `@`). Gộp T2–T4 thành 1 commit.
- 2026-10-25 · Claude · T3 · Quyết định: Claude đã bỏ `priceTag` khỏi `foods.ts` và khỏi `NightSection.tsx` (sửa nhỏ, trước khi Antigravity nhận file).
- 2026-10-25 · Claude · T4 · Quyết định: thanh tiến độ tạm nằm ở `page.tsx` ngay dưới Header (`top-[68px]`). **Antigravity (T7/T10)** được phép chuyển nó vào `Header.tsx` (`ui/**` thuộc Antigravity), và phải kiểm nó không đè nội dung trên mobile. Khi chuyển, ghi lại vào đây để Codex xóa khối trong `page.tsx`.
- 2026-10-25 · Claude · T2 · **Chưa so ảnh trước/sau** (sandbox Codex không chạy được `next dev`). Antigravity: mở đầu T7 bằng việc so `web 2` (`npm run dev` cổng 3000) với `web 3` (cổng 3003) và ghi khác biệt vào `docs/web3/qa/issues.md`.
- 2026-10-25 · Claude · lưu ý · Chế độ ngày/đêm tự đặt lại mỗi khi đổi section (`page.tsx` useEffect). Nút ngày/đêm chỉ ghi đè được tới lần cuộn sang section kế. Chấp nhận cho bản demo.
- 2026-10-25 · Codex · T5 · Bản đồ lọc marker theo ba lớp, có chú giải, bốn mốc từ `timeline.ts`, kéo một ngón và chụm hai ngón để thu phóng. Mốc chưa có nguồn hiện badge kiểm chứng ở chế độ dev; dữ liệu nguồn chờ H2.
- 2026-10-25 · Codex · T6 · Giữ ba ID kỷ vật cũ để không mất tiến trình đã lưu; đổi tên và xếp kỷ vật theo ba lớp. `SourcesPanel` hiện `[CHƯA CÓ NỘI DUNG]` cho tới H2. Đã viết test Vitest cho `layers.ts` và helper trạng thái store; sandbox không chạy Vitest/build/dev hay commit. Typecheck cuối qua; lint lượt đầu exit 0 với 1 warning cũ ở GameSection, đã sửa warning nhưng lượt lint cuối chạy quá lâu nên phải dừng, cần Claude chạy lại.
- 2026-10-25 · Antigravity · T7 · Đã so sánh `web 2` (port 3000) và `web 3` (port 3003) bằng trình duyệt thực, lưu ảnh chụp và danh sách khác biệt vào `docs/web3/qa/issues.md`. Đã chuyển thanh tiến độ `Sáng · Trưa · Chiều · Đêm` vào `Header.tsx` và gỡ khối rời trong `page.tsx`. Hoàn thiện `HeroSection.tsx` (intro ban mai mặt trời mọc + sương tan, lời thoại Mèo từ `STORY.s1`, câu hỏi mở, `ScrollCue`, `AudioToggle` cho `AUD_S1_01`, `AssetPlaceholder`). `typecheck`, `lint`, `test`, `build` đều xanh.
- 2026-10-25 · Antigravity · T8 · Hoàn thiện S3 (`StreetDeckSection` lọc 3 địa danh lớp Thăng Long cổ, thẻ lật mặt trước/mặt sau kèm ảnh placeholder `IMG_S3_01..03`) và S4 (`EastWestLayerSection` thay thế khối `<section id="s4">` trong `page.tsx`, gồm 2 khối `ImageCompare` kéo xưa↔nay có chuột + touch + bàn phím + nút đổi sang xếp dọc cho `IMG_S4_01_old/new` và `IMG_S4_02_old/new`, cùng hồ sơ 5 địa danh Á–Âu bố cục khác S3). Cập nhật `LandmarkModal` hiện badge lớp thời gian + ảnh placeholder. `typecheck`, `lint`, `test`, `build` đều xanh.
- 2026-10-25 · Antigravity · T9 · Hoàn thiện `NightSection.tsx` và `VideoBlock.tsx`: dựng khung không khí chuyển cảnh hoàng hôn → đêm với dãy đèn lồng và ô cửa sổ sáng dần khi vào chế độ đêm, khối `VideoBlock` cho `VID_S5_01` (poster minh họa + nút phát rõ + bật/tắt phụ đề), và khối 3 món ăn tiêu biểu (`pho_bo`, `cha_ca`, `ca_phe_trung`) gắn với câu chuyện phố. Không chạm vào `GameSection.tsx`. `typecheck`, `lint`, `test`, `build` đều xanh.
- 2026-10-25 · Antigravity · T10 · Thiết lập motion system tại `src/styles/motion.ts` và `src/styles/motion.css` (imported trong `globals.css`); thêm `SectionRevealController` kích hoạt reveal khi các section S1–S6 vào viewport; thêm dải chuyển lớp (`layer-transition-band`) giữa Lớp 1 → Lớp 2 → Lớp 3; hỗ trợ `prefers-reduced-motion` tắt toàn bộ hiệu ứng lặp và ẩn hạt sen nền (`LotusBackground`). `typecheck`, `lint`, `test`, `build` đều xanh.
- 2026-10-26 · Antigravity · T11 · Đã chạy QA trình duyệt trên bản production build (`npm run build && npm run start` cổng 3003) ở 4 kích thước `360×800`, `390×844`, `768×1024`, `1440×900`; lưu đủ 24 ảnh chụp `docs/web3/qa/t11-<width>-s1..s6.png`; đi thử toàn bộ câu chuyện đạt ~3 phút 45 giây; lưu kết quả Lighthouse Mobile (`docs/web3/qa/lighthouse.md`: Performance 91 → 98, Accessibility 94 → 100) và danh sách lỗi hợp nhất tại `docs/web3/qa/issues.md` (phân rõ chủ sở hữu Antigravity vs Codex).
- 2026-10-26 · Codex · T13 · Vercel giữ output Next.js mặc định, Root Directory `web 3` cấu hình trong dashboard nên không cần `vercel.json`; Docker mới bật standalone qua `WEB3_DOCKER_STANDALONE=1`. Đã viết Dockerfile Node 24 Alpine, `.dockerignore` và hướng dẫn deploy/offline. `npm run typecheck` và `node --check next.config.mjs` đạt; sandbox cấm build/Docker nên Claude cần kiểm thực tế và commit.
- 2026-10-26 · Codex · T15 · `P02-P03.md` và `P07-checklist.md` đã đối chiếu sau T12; ảnh/audio/video còn missing, nguồn rỗng, chưa có người thử hay video nộp. H1–H6 vẫn thuộc nhóm; cập nhật cuối chưa commit.
- 2026-10-26 · Claude · T7 · Theo yêu cầu người dùng: khôi phục nhân vật Phượt thủ & Mèo **đi qua đi lại** trên dải cỏ S1 (như web 2), có bong bóng thoại, chạm để nghe câu tiếp. Sửa `HeroSection.tsx` + `motion.css` (tắt khi reduced-motion). **Antigravity: giữ nhân vật này, đừng xóa khi sửa T12.**
- 2026-10-26 · Codex · T12 · Đã sửa ISS-05..09 trong file Codex sở hữu, viết test cho ghi đè ngày/đêm; `npm run typecheck` và `npm run lint` đạt. Theo giới hạn phiên này chưa chạy test/build/dev; cần Claude kiểm lại bằng test, build và trình duyệt ở 360px trước commit.
- 2026-10-26 · Codex · T14 · Đã tạo năm tài liệu tiếng Việt trong `docs/web3/presentation/`, liên kết ảnh QA T11 S1–S6 và ghi rõ tư liệu thật, nguồn, người thử, URL công khai, video cuối còn thiếu. Chưa commit.
- 2026-10-26 · Codex · T15 · Đã chốt mô tả ISS-09: nút ngày/đêm giữ lựa chọn trong vùng S1–S4 hoặc S5–S6, tự đổi khi cuộn qua ranh giới S4↔S5.

## 8. Việc còn lại của nhóm (H1–H6)

- **H1:** Quay/chụp/thu tư liệu thật, đặt đúng tên asset và cập nhật trạng thái trong `assets.ts`.
- **H2:** Kiểm nguồn từng dữ kiện, hoàn thành P05 và `sources.ts`, rồi mới đánh dấu `verified: true`.
- **H3:** Quyết định giữ hay bỏ Lăng Bác khỏi tuyến S2.
- **H4:** Xác nhận với giảng viên việc dùng web tự code bằng Next.js.
- **H5:** Thử với ít nhất hai người ngoài nhóm và trên điện thoại thật; ghi P06 và lỗi vào `issues.md`.
- **H6:** Quay video trải nghiệm cuối 2–4 phút và hoàn thiện bộ thư mục nộp `01_Web`–`05_Video`.
