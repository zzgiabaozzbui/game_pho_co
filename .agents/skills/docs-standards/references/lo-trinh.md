# Lộ trình dự án

## Mục lục

- Cấu trúc
- Front-matter `intent.md`
- Luật kiểm
- Migrate bản 1 → bản 2
- Lập và backfill
- Báo cáo

## R-171 · `docs/du-an/lo-trinh.json` — hợp đồng cho máy đọc

Lộ trình trả lời "dự án đang đi tới đâu". "Dự án là gì" đã có ở `00-project-<project>`, `docs/kien-truc/c4.md`,
`GLOSSARY.md`, `docs/adr/`; không chép sang đây. Lộ trình là tuỳ chọn: project không có file này thì bỏ qua mọi khoá
dưới đây, không phải lỗi.

Bốn tầng: **Đích** (mục tiêu tối thượng: làm xong hệ thống, nâng cấp thành công) → **Hạng mục** (module hoặc giai đoạn
của một Đích) → mission (`docs/artifact/<…>/`) → task (bảng R-132).

### Cấu trúc

```json
{
  "schemaVersion": 2,
  "module": [
    { "id": "ho-so", "ten": "Hồ sơ" }
  ],
  "dich": [
    {
      "id": "DICH-01",
      "ten": "Hệ thống chạy thật bản 1",
      "loai": "xay_moi",
      "trang_thai": "DOING",
      "chu": "Trưởng dự án",
      "han": "2027-03-31",
      "doi_han": [],
      "nguong": 1,
      "thay_the": null,
      "adr": null,
      "ly_do_bo": null,
      "khong_lam": [
        { "noi_dung": "Ứng dụng di động", "ly_do": "Người dùng làm trên máy tính tại cơ quan", "ngay": "2026-09-01", "adr": null }
      ],
      "tieu_chi": [
        { "id": "TC-01", "noi_dung": "Người dùng nghiệm thu UAT", "kiem": "biên bản UAT có chữ ký", "diem": 0, "dat_luc": null, "bang_chung": null }
      ]
    }
  ],
  "hang_muc": [
    {
      "id": "HM-01",
      "dich": "DICH-01",
      "ten": "Module Hồ sơ chạy thật",
      "loai": "module",
      "module": "ho-so",
      "trang_thai": "TODO",
      "pha": null,
      "chu": null,
      "han": null,
      "doi_han": [],
      "adr": null,
      "ly_do_bo": null,
      "khong_lam": [],
      "tieu_chi": []
    }
  ],
  "nhip": { "kieu": "sprint", "so_ngay": 10 },
  "sprint": [
    { "id": "S-01", "muc_tieu": "Nộp hồ sơ trực tuyến chạy trên môi trường thử", "bat_dau": "2026-12-01", "trang_thai": "DOING" }
  ]
}
```

| Khoá | Bắt buộc | Giá trị |
|---|---|---|
| `schemaVersion` | có | `2` (bản 1: mục Migrate) |
| `id` | có | Đích `DICH-NN`, hạng mục `HM-NN`, module chữ thường không dấu nối bằng `-`. Duy nhất trong file, vĩnh viễn, không dùng lại kể cả khi mục đã `SKIP` |
| `ten` | có | một dòng |
| `dich[].loai` | có | `xay_moi` · `nang_cap` · `van_hanh` |
| `hang_muc[].loai` | có | `module` · `giai_doan` |
| `trang_thai` | có | `TODO` · `DOING` · `DONE` · `SKIP` (tập con của R-132); USER quyết, agent ghi sau khi USER xác nhận |
| `han` | không | `YYYY-MM-DD` hoặc `null` |
| `hang_muc[].dich` | có | `id` của một Đích |
| `hang_muc[].module` | không | `id` trong `module[]` hoặc `null` |
| `dich[].thay_the` · `dich[].adr` · `hang_muc[].adr` | không | `id` Đích bị thay · đường dẫn ADR ghi lý do; hoặc `null` |
| `tieu_chi[]` | Đích `xay_moi` / `nang_cap`: ít nhất một; còn lại: không | mỗi mục `id` (`TC-NN`, duy nhất trong file, vĩnh viễn) · `noi_dung` · `kiem` (lệnh thoát 0 = đạt, hoặc câu tả cách kiểm khi không tự động được) · `diem` (số 0–1; `null` = chưa chấm, tính 0) · `dat_luc` (`YYYY-MM-DD` hoặc `null`) · `bang_chung` (sha commit, tên biên bản, hoặc `null`) |
| `chu` | có | tên người hoặc vai chịu trách nhiệm, một dòng, không email (R-078); hoặc `null` |
| `doi_han[]` | có | mỗi lần dời `han` một mục `{ "han_cu": "YYYY-MM-DD", "ly_do": "<một dòng>" }`, thêm cuối mảng; chưa dời thì `[]` |
| `dich[].nguong` | có | số trong `(0, 1]`, mặc định `1` |
| `khong_lam[]` | có | mỗi mục một thứ Đích / hạng mục không làm: object `{ "noi_dung", "ly_do", "ngay", "adr" }` (`noi_dung`, `ly_do` một dòng; `ngay` `YYYY-MM-DD` hoặc `null`; `adr` đường dẫn ADR hoặc `null`), hoặc chuỗi một dòng (dạng cũ, vẫn hợp lệ). Mục mới ghi dạng object; không có thì `[]` |
| `ly_do_bo` | không | một dòng: vì sao Đích / hạng mục `SKIP`; hoặc `null`. Đích bị thay ghi lý do ở `adr` của Đích mới |
| `hang_muc[].pha` | có | `do` (chưa biết hết việc) · `lam` (đã biết hết việc, chỉ còn làm) · `null` |
| `nhip` | không | `null`, `{ "kieu": "kanban", "wip": <số nguyên ≥ 1> }` hoặc `{ "kieu": "sprint", "so_ngay": <số nguyên ≥ 1> }`. Không có hoặc `null` = project không khai nhịp |
| `sprint[]` | không; chỉ có mục khi `nhip.kieu` là `sprint` | mỗi mục `id` (`S-NN`, duy nhất, vĩnh viễn) · `muc_tieu` (Sprint Goal, một dòng) · `bat_dau` (`YYYY-MM-DD`) · `trang_thai` (`TODO` · `DOING` · `DONE`). Ngày kết thúc không lưu: `bat_dau` + `nhip.so_ngay` − 1; không gia hạn riêng từng sprint |

- Tiêu chí **đạt** khi `diem` ≥ `nguong` của Đích; tiêu chí hạng mục dùng `nguong` của Đích cha. `dat_luc` là ngày
  tiêu chí đạt lần đầu, `bang_chung` là bằng chứng lúc đó.
- `trang_thai`, `pha`, `diem`, `chu`, `han`, `doi_han`, `nguong`, `khong_lam`, `ly_do_bo`: agent đề xuất, USER xác nhận rồi agent
  mới ghi. Không hạ `nguong` để Đích đạt; đổi `nguong` cần USER duyệt kèm lý do.
- Đề xuất `pha: lam` (hạng mục `pha: do` hoặc `null`) khi không còn câu hỏi chặn mở (định nghĩa: `brainstorming` ›
  `discovery.md`): mỗi dòng `Chặn?` có trong bảng Câu hỏi mở của các mission thuộc hạng mục đã có câu trả lời ở mục
  `Đã chốt`; mission không có bảng này coi như không có câu hỏi chặn. Kiểm lúc một mission của hạng mục chuyển `done`
  và lúc đề xuất hạng mục `DONE`.
- Dời `han`: thêm `{ han_cu, ly_do }` vào cuối `doi_han` và đổi `han` trong cùng một commit.
- Việc còn trong Đích nhưng chưa tới lượt → hạng mục `TODO`, không ghi `khong_lam` (cùng quy ước `## Không làm` ở
  `style.md` › khung `intent.md`).
- Bỏ một thứ khỏi phạm vi (thêm `khong_lam`, chuyển Đích / hạng mục sang `SKIP`) → ghi lý do USER nêu, kèm `ngay`. USER chưa nêu lý do → hỏi (R-138), không tự suy; USER không có lý do → `ly_do_bo` để `null`, hoặc ghi `khong_lam` dạng chuỗi. Quyết định khó đảo ngược hoặc ảnh hưởng ngoài Đích → ADR (`grilling` › `adr.md`), ghi đường dẫn vào `adr`.
- Ghi JSON thụt 2 dấu cách, giữ thứ tự khoá như mẫu, mục mới thêm cuối mảng.
- `kiem` không chứa host, IP, credential (R-078): lệnh đọc giá trị từ biến môi trường. Không tool nào tự chạy `kiem`.
  Agent chạy `kiem` chỉ khi USER duyệt đích danh chuỗi lệnh đó trong lượt; lệnh ngoài verify của project (R-119) thì
  hỏi trước. USER xác nhận rồi mới ghi `dat_luc` và `bang_chung`.
- Đích bất biến: không sửa `ten`, `loai`. Đổi Đích → Đích cũ `SKIP`, Đích mới ghi `thay_the` và `adr` (`grilling`
  › `adr.md`). Hạng mục và tiêu chí sửa được khi USER duyệt; chuyển hạng mục sang Đích mới = đổi khoá `dich`.
- Task trong plan không sửa `lo-trinh.json`: đổi trạng thái Đích / hạng mục làm sau, cùng USER, commit theo R-015.
- Nhịp: WIP đếm mission ở cột `Doing`, `Blocked`, `Chờ-user` trong `docs/artifact/index.json`, không lọc theo nhánh.
  Hook đầu phiên in dòng `NHỊP:` lúc đầu phiên và lúc compact; mission mở giữa phiên không được đếm lại. Dòng đó báo vượt
  WIP → báo USER trước khi mở mission mới; USER vẫn mở thì làm tiếp, không hỏi lại trong phiên. Sprint hết hạn → hỏi USER
  đóng sprint; USER chưa đóng thì không hỏi lại trong phiên. `sprint[].trang_thai`: agent đề xuất, USER xác nhận rồi agent
  mới ghi.
- Retro: USER xác nhận sprint chuyển `DONE`, hoặc hạng mục `giai_doan` chuyển `DONE` → agent đề xuất một lần chạy
  "rút luật" từ các dòng `cải tiến quy trình` trong mục `Bài học` của `progress.md` các mission thuộc sprint / hạng mục đó
  (`bao-tri-luat` › `ghi-luat-moi.md` A1).

### Front-matter `intent.md`

Các khoá tuỳ chọn, cạnh `muc_rui_ro` (R-133) và `trang_thai` (R-092):
- `hang_muc: HM-NN` — một hạng mục chính. Project có `lo-trinh.json` → khi viết `intent.md`, agent đề xuất hạng mục
  khớp trong câu hỏi đang có (R-138), USER xác nhận; không khớp → không ghi khoá (mission ngoài lộ trình).
- `module: <id>` — chỉ cho mission ngoài lộ trình; mission có `hang_muc` lấy module của hạng mục.
- `tieu_chi: TC-NN, TC-NN` — tiêu chí của hạng mục hoặc Đích cha mà mission phục vụ, một dòng, cách nhau dấu phẩy; chỉ
  ghi khi có `hang_muc`. Agent đề xuất cùng `hang_muc`, USER xác nhận.
- `xong_luc: YYYY-MM-DD` — người ghi `trang_thai: done` ghi kèm (Board tự ghi); đã có thì giữ, kể cả khi đánh `done`
  lại; đổi sang `archived` hoặc bỏ `trang_thai` thì xoá `xong_luc`. Mission đã `done` trước khi có khoá này không thêm
  `xong_luc`: báo cáo ghi "không rõ".
- `sprint: S-NN` — một sprint. Project có `nhip.kieu: sprint` → khi viết `intent.md`, agent đề xuất sprint `DOING`
  trong câu hỏi đang có (R-138), USER xác nhận. Mission chưa xong khi sprint đóng → USER quyết chuyển khoá sang sprint mới.

Thêm, sửa các khoá này không đổi Goal của `intent.md` (như `trang_thai`, R-092).

### Luật kiểm

Chạy `node <thư mục cài skill docs-standards>/scripts/kiem-lo-trinh.mjs` (vd `.claude/skills/docs-standards/…`,
`.agents/skills/docs-standards/…`) ở gốc repo trước khi commit `lo-trinh.json` và khi báo cáo; thoát 1 = còn lỗi hoặc
quá hạn. Lỗi, quá hạn → sửa trước khi commit; cảnh báo → nêu trong báo cáo. Không chạy được Node → kiểm bằng đọc theo
bảng dưới. File `schemaVersion: 1` chỉ kiểm khoá của bản 1: "đạt" = có `dat_luc`, Đích `DONE` còn tiêu chí chưa có
`dat_luc` là cảnh báo, quá `han` là cảnh báo, kèm cảnh báo cần migrate.

| Loại | Điều kiện |
|---|---|
| Lỗi | JSON không đọc được · `schemaVersion` khác `1`, `2` · thiếu khoá bắt buộc · giá trị ngoài danh sách · `id` trùng · `hang_muc[].dich`, `hang_muc[].module`, `thay_the` trỏ `id` không có · Đích `xay_moi` / `nang_cap` không có tiêu chí · `diem` ngoài `[0, 1]` · `nguong` ngoài `(0, 1]` · `chu` có `@` · mục `doi_han` thiếu `han_cu` / `ly_do` · `id` tiêu chí sai mẫu · mục `khong_lam` dạng object thiếu `noi_dung` / `ly_do` hoặc `ngay`, `adr` sai · `ly_do_bo`, `hang_muc[].adr` không phải một dòng hoặc `null` · `nhip` sai dạng, `kieu` ngoài danh sách, `wip` / `so_ngay` không phải số nguyên ≥ 1 · `sprint` không phải mảng · `sprint[]` có mục khi không có `nhip` hoặc `nhip.kieu` khác `sprint` · `id` sprint sai mẫu `S-NN` hoặc trùng · `muc_tieu` sprint không phải một dòng · `bat_dau` sai dạng · `trang_thai` sprint ngoài danh sách |
| Quá hạn (bản 2) | quá `han` mà chưa `DONE` / `SKIP` — đổi `han` kèm `doi_han`, hoặc `SKIP`; thoát 1 nhưng trang Lộ trình vẫn hiện |
| Cảnh báo | Đích `DONE` có điểm trung bình tiêu chí dưới `nguong` · hạng mục `DONE` còn tiêu chí chưa đạt · tiêu chí của Đích / hạng mục chưa `DONE` / `SKIP` đạt hơn 90 ngày (nên kiểm lại) · hạng mục `DOING` chưa có `pha` · `han` không sau `han_cu` cuối của `doi_han` · hơn một Đích `DOING` không phải `van_hanh` · hạng mục `DONE` còn mission chưa `done` / `archived` · `intent.md` có `hang_muc` / `module` / `tieu_chi` trỏ `id` không có, hoặc `tieu_chi` không thuộc hạng mục / Đích cha của mission · file bản 1 cần migrate · Đích / hạng mục `SKIP` thiếu `ly_do_bo` (trừ Đích bị Đích khác `thay_the`) · hơn một sprint `DOING` · sprint `DOING` quá ngày kết thúc · hai sprint trùng ngày (khoảng `bat_dau` → ngày kết thúc giao nhau, tính cả hai đầu) · `intent.md` có `sprint` trỏ `id` không có |

### Migrate bản 1 → bản 2

1. `git status` thấy `lo-trinh.json` còn thay đổi chưa commit → không migrate, báo USER (R-114).
2. `node <thư mục cài skill docs-standards>/scripts/migrate-lo-trinh.mjs` ở gốc repo: in bản 2 ra màn hình, không
   ghi file. Script thêm khoá mới để trống, đánh `id` tiêu chí theo thứ tự, `diem` = 1 cho tiêu chí đã có `dat_luc`.
3. Trình USER các giá trị cần chốt: `pha` của hạng mục `DOING`, `diem` của tiêu chí chưa đạt, `chu`, `khong_lam`
   (R-138).
4. USER duyệt → chạy lại với `--write`, điền giá trị USER duyệt, chạy script kiểm; commit theo R-015.

### Lập và backfill

1. Đọc hồ sơ "dự án là gì" (đầu file này) và front-matter mọi `intent.md`.
2. Đề xuất Đích kèm tiêu chí, hạng mục, danh sách module; gom mission đã có vào hạng mục. Trình bằng bảng, hỏi USER
   duyệt (R-138); chưa duyệt thì không ghi file.
3. Duyệt xong → ghi `lo-trinh.json`, chạy script kiểm, thêm `hang_muc` vào `intent.md` của các mission USER duyệt gán;
   `intent.md` nào còn thay đổi chưa commit → không ghi file đó, báo USER (R-114). `lo-trinh.json` và các `intent.md`
   đổi không phải hiện vật task: liệt kê, commit khi USER đồng ý (R-015).

### Báo cáo

Chạy script kiểm với `--json`: kết quả có `lo-trinh.json` đã đọc, lỗi, quá hạn, cảnh báo, tổng hợp đạt / điểm mỗi Đích và hạng mục, `nhip`, `sprint[]` kèm `ket_thuc` và front-matter (`trang_thai` ·
`hang_muc` · `module` · `tieu_chi` · `xong_luc` · `sprint`) của mọi mission. Không dùng `docs/artifact/index.json` (index bỏ mission `done` /
`archived` và không mang các khoá này); không chạy được Node → đọc `lo-trinh.json` và front-matter `intent.md` trực
tiếp; chưa cần thì không đọc thân intent. Trả lời theo thứ tự: Đích đang chạy (điểm trung bình so `nguong`, tiêu chí đạt / chưa, `dat_luc` cũ nhất) ·
từng hạng mục (pha, mission xong / tổng, `archived` không tính) · tỉ lệ mission ngoài lộ trình · quá hạn và cảnh báo của luật kiểm · thứ không làm và mục `SKIP` kèm lý do.

**Vì sao:** Observatory và AI chỉ thấy tiến độ từng mission; không trả lời được dự án xong chưa, còn thiếu gì (2026-10-30). Đợt 3: số mission xong không thấy việc chưa biết; tiêu chí chỉ đạt / chưa
(2026-10-31). Đợt 4: `khong_lam` và mục `SKIP` không có lý do, sau vài tháng không ai biết vì sao bỏ (2026-11-12).
