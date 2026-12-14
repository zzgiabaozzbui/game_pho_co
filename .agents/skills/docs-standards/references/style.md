# Nơi lưu hiện vật của một task

## Mục lục

- R-092 · Hiện vật của task nằm chung ở một thư mục theo quy ước, `intent.md` bắt buộc khi có thư mục hiện vật
- R-132 · Bảng tiến độ trong `progress.md` — hợp đồng cho máy đọc
- R-133 · Mức rủi ro trong front-matter `intent.md`, hiện vật bắt buộc theo mức
- R-074 · Bắt buộc
- R-075 · Cấm
- R-076 · Khi sửa tài liệu đã có
- R-077 · Liên quan

## R-092 · Hiện vật của task nằm chung ở một thư mục theo quy ước, `intent.md` bắt buộc khi có thư mục hiện vật

Mỗi task một thư mục (ví dụ `docs/artifact/<YYYY-MM-DD-HHMM-tên>/` — project khai đường dẫn chính
xác ở file thông tin project (`00-project-<project>`) nếu khác). Chuỗi diễn sinh **`intent → spec? → plan`**: tầng dưới dẫn xuất từ
tầng trên, không tạo độc lập. **`intent.md` bắt buộc khi task có thư mục hiện vật** (R-133), tạo đầu tiên; file khác chỉ tạo khi khớp cột "Tạo khi":

| File | Là gì | Chứa · không chứa | Tạo khi |
|---|---|---|---|
| `intent.md` | WHAT/WHY | vấn đề, scope, cái **không** làm, acceptance đo được; bug: hành vi hiện tại / mong đợi / nguyên nhân · không chứa cách làm | task từ MEDIUM, task có plan, task ghi `research.md` |
| `spec.md` | HOW kỹ thuật | contract API, schema, business rule, luồng — mỗi mục trỏ về dòng acceptance · không chứa danh sách task | đổi contract/schema, BE + FE phối hợp, hoặc `brainstorming` › `kien-truc.md` mức 2 (Component, sequence, phần đổi so với `docs/kien-truc/c4.md`) |
| `plan.md` | task diễn sinh, **bản đã duyệt** | task (mục `### <ID>`), file đụng, verify, rollback → `rollback*` (R-133); mỗi task trỏ về mục spec hoặc dòng acceptance; mục `Global Constraints` (ràng buộc áp mọi task, mỗi dòng trỏ mục spec / rule, không chép thân), `Review Focus` (≤ 5 input hoặc cách hỏng mà spec ngụ ý nhưng test chưa phủ, mỗi dòng có test ở task sở hữu), khối `Interfaces` trong mỗi task (Consumes / Produces, chữ ký chính xác); task luật / skill / agent / hook / `CLAUDE.md` mang câu chữ nguyên văn · plan mới không bảng tiến độ, không mục `Đã chốt` / `Đã thử` (ở `progress.md`); không chép lại contract/rule · USER duyệt xong thì khi chạy không sửa, kể cả tick checkbox; sửa = đổi plan, USER duyệt lại | cần USER duyệt cách làm, nhiều bước, HIGH/CRITICAL |
| `progress.md` | trạng thái khi chạy | front-matter `chay_tu` · `plan_duyet` (R-132); bảng tiến độ R-132 — trạng thái + sha + **số vòng review · số lần verify fail** (vd ``DONE — `abc1234` · R1 · F0``) — dữ liệu cho `bao-tri-luat` thấy luồng nào hay vỡ; mục **Kiểm trước khi chạy** (`subagent-driven-development`), **Đã chốt**, **Đã thử, không được**, **Bài học** (cuối plan, `chay-plan.md` §8) · chỉ main ghi; lịch sử = `git log -p progress.md`, không thêm mục nhật ký | có `plan.md` (plan mới) |
| `rollback*` | cách lùi (file `rollback.md` hoặc thư mục `rollback/`) | bước lùi, script lùi (`.sql`…), cách kiểm đã lùi xong | theo R-133 |
| `research.md` | đầu vào quyết định | câu hỏi, bằng chứng (file:dòng, URL), trade-off · không chứa quyết định cuối | research để quyết việc khác, hoặc `brainstorming` › `kien-truc.md` mức 1 (mục theo `brainstorming` › `discovery.md`) |
| `decision.md` | link tới ADR liên quan task | mỗi dòng `[<quyết định>](<đường dẫn ADR>) · <trạng thái> · <vì sao liên quan task>` (`grilling` › `adr.md`) · không chép nội dung ADR | task sinh ADR mới hoặc chạm khu vực có ADR `accepted` |
| `nguon/` | chat, biên bản gốc làm nguồn quyết định | nguyên văn đã che theo R-164 (`grilling` › `adr.md`) · không chứa quyết định đã rút (ở `docs/adr/`) | USER dán chat / biên bản có quyết định |
| `review.md` | sổ finding · main ghi | mỗi finding CRITICAL / HIGH / MEDIUM cần nhớ một dòng `<ID> · R<n> · <mức> · file:dòng · tóm tắt · mở / đã sửa <sha> / hoãn`; chỉ USER bác, dòng bác theo mẫu `ngày · mã luật · lý do`; rủi ro còn lại · không ghi LOW, không chứa log review đầy đủ, không chép diff | review diễn ra ở phiên khác, USER bác finding, hoặc `subagent-driven-development` có finding |
| `report/<ID>.md` | bằng chứng một task · implementer ghi | việc đã làm (1–3 dòng), lệnh verify + dòng kết quả cuối, chỗ lệch plan, lo ngại; mỗi vòng sửa nối thêm một mục · không dán log thô, không chép yêu cầu (ở `plan.md`), diff hay danh sách file (ở git) | task trong plan do subagent làm |
| `chuyen-task.jsonl` | log chuyển task khi chạy plan · chỉ main ghi | mỗi lần chuyển, trả về, dừng một dòng JSON theo `subagent-driven-development` › `chay-plan.md` §3 i · không sửa, không xoá dòng cũ, không PII | plan chạy bằng `subagent-driven-development` |

- **Khung `intent.md`** (chỉ áp cho intent tạo mới; sửa intent cũ không dựng lại heading): `## Vấn đề` · `## Scope` ·
  `## Không làm` · `## Acceptance` · `## Đã chốt`, đúng tên và thứ tự này; `Đã chốt` luôn là mục cuối, để trống được.
  Mục chưa có nội dung → `**[TODO]**` kèm người trả lời; mục không áp (vd `Không làm` của intent research) → một dòng
  `Không áp: <lý do>`. `## Không làm` chỉ ghi thứ nằm ngoài Goal; việc vẫn trong Goal nhưng để
  đợt sau ghi một dòng `Để sau: <việc>` ở `## Scope`. Thêm khi có nội dung: `## Muốn` (kết quả USER mong đợi, 1–2 dòng) sau `Vấn đề`; `## Không áp`
  (`brainstorming` §5) rồi `## Nguồn` (R-074) ngay trước `Đã chốt`. Goal bất biến (dưới) = `Vấn đề` + `Muốn`.
- **Phiên dài:** task nhiều bước (vd bóc corpus nhiều mục, E2E suite, migration) → `plan.md` + `progress.md` commit
  **trước** task 1 (nhánh: R-015), kiểm `git log` thấy commit đó rồi mới làm task 1; xong mỗi task cập nhật `progress.md` ngay; ô đi chung commit của task kế (`chay-plan.md` §3). Phiên mới nối lại **chỉ từ** `intent.md` + `progress.md` + `plan.md` (mục của task `DOING`) + `review.md`
  (dòng `mở`) + `report/<ID>.md` của task `DOING` + `git status` / `git log --grep <ID>`, không cần lịch sử chat.
- **Đã chốt:** quyết định USER chốt giữa chừng → 1 dòng `ngày · quyết định · ai chốt` ở mục `Đã chốt` của `progress.md` (plan cũ: `plan.md`). Phiên sau
  đọc mục này, không hỏi lại. Chưa có `progress.md` → mục `Đã chốt` cuối `intent.md`. Mỗi dòng mới → kiểm theo `grilling` › `adr.md` › Dò ADR; `decision.md` dạng cũ của task đã xong giữ nguyên, không chuyển.
- **Đã thử, không được:** hướng đã thử và hỏng → 1 dòng `ngày · cách · vì sao hỏng` (lỗi / lý do chính xác) ở
  mục `Đã thử, không được` của `progress.md` (plan cũ: `plan.md`), cạnh `Đã chốt`. Phiên sau đọc, không thử lại.
  Chỉ ghi hướng hỏng. Việc USER duyệt, quyết định, kết quả đo và bước đã xong ghi ở `Đã chốt`. Hook đầu phiên đọc
  mục này như danh sách cách không được lặp lại.
- **Sửa một chiều:** tầng trên sai → sửa tầng trên (USER duyệt lại) rồi sinh lại phần phụ thuộc; cấm vá
  plan để lách spec. Goal trong `intent.md` bất biến — đổi Goal là task mới; scope/acceptance sửa được khi USER duyệt.
  Front-matter `intent.md` có thể có khóa `trang_thai: done|archived` để ghi quyết định cuối của người dùng; không có khóa nghĩa là mission còn theo dõi. Chỉ Board hoặc người dùng sau xác nhận mới thêm, đổi hoặc xóa khóa này. `trang_thai` là siêu dữ liệu trạng thái, không phải Goal. Thay đổi riêng khóa này không vi phạm quy định Goal trong `intent.md` bất biến.
- **Task đủ nhỏ cho subagent context hẹp:** một task = một mục đích, một lệnh verify chạy được không cần người (thoát 0 = đạt, không phải câu mô tả);
  đổi hành vi code chưa có test → thêm tiêu chí so kết quả cũ/mới (viết test chụp hành vi hiện tại trước khi sửa code chưa có test, R-130); đụng ≤ 3 file; phần
  phải đọc thêm = đúng mục spec nó trỏ (đường dẫn + heading), không phải cả spec hay task khác. Vượt → tách.
- **Khai song song:** cột `File đụng · Phụ thuộc · Đợt`; cùng đợt không chung file; đổi contract → đợt
  sau cổng contract. Thiếu cột → chỉ chạy tuần tự. Song song cần mỗi agent một worktree (worktree chỉ khi refactor rộng, migration, nhiều subagent song song, HIGH/CRITICAL dễ gãy build, USER yêu cầu hoặc working tree có thay đổi dở, R-123).

- Đặt `HHMM` (hoặc tương đương) = thời điểm tạo thư mục, để các task cùng ngày xếp đúng thứ tự mới
  nhất. Thư mục đã có không đổi tên — luật và bản đồ tài liệu của project đang trỏ tới chúng.
- Tên thư mục **không gắn tool/workflow** cụ thể (không đặt riêng theo tên một skill workflow):
  tool nào sinh hiện vật cũng ghi về đây. Đây là "user preference override" nơi lưu mặc định của
  skill workflow từ plugin.
- Task có thư mục hiện vật thì bắt buộc `intent.md`: thiếu nó thì phiên sau không biết task định làm gì và không làm gì, plan
  chỉ ghi cách làm.
- **Cách agent tra mission:** Tra `docs/artifact/index.json` trước và chỉ mở mục cần thiết; folder vắng index thì đọc front-matter `intent.md`. Giá trị `done`/`archived` là trạng thái cuối; thiếu hoặc sai khóa là còn theo dõi. Thiếu `intent.md` phải báo lỗi dữ liệu; nếu cần danh sách đầy đủ, sinh lại index từ artifact.
- **Lộ trình:** project có `docs/du-an/lo-trinh.json` → khi viết `intent.md`, đề xuất khoá `hang_muc` và `tieu_chi` theo `lo-trinh.md` (R-171).

## R-132 · Bảng tiến độ trong `progress.md` — hợp đồng cho máy đọc

Mọi plan mới có bảng này trong `progress.md` cùng thư mục, kể cả plan ngắn; tạo `progress.md` cùng lúc với `plan.md`.
Thư mục chưa có `progress.md` (plan cũ) giữ bảng trong `plan.md`, không backfill. Công cụ đọc tiến độ đọc `progress.md`,
không có thì `plan.md`; chỉ đọc bảng, không suy từ chữ.

- **Bảng task đầu tiên** của `progress.md` (plan cũ: của `plan.md`). Cột bắt buộc: `ID | Task | Phụ thuộc | Trạng thái` (`Phụ thuộc` ghi `—` khi không có).
  Tuỳ chọn: `Ai làm | File đụng`; `File đụng` bắt buộc khi plan chạy bằng `subagent-driven-development` hoặc khai song song (R-092).
  Bảng khác (vd bảng module) đặt sau bảng tiến độ, ở `plan.md` hoặc ở `spec.md`.
  Cột khác (`Verify`, `Đợt`…) được thêm, máy bỏ qua. Bí danh: `Trạng thái`=`Status` · `Phụ thuộc`=`Deps` ·
  `Ai làm`=`Ai`=`Agent`.
- **Ai tạo, lúc nào:** `plan.md` mới mở đầu bằng front-matter, trước tiêu đề `#`:
  `tao_boi: <git user.name> · <agent> (<model>)` (vd `An · main (claude-opus-5-5)`) ·
  `tao_luc: <YYYY-MM-DDTHH:MM±hh:mm>` (giờ ghi file lần đầu, kèm múi giờ). Ghi một lần, cập nhật plan không đổi.
  Không ghi email (R-078). Plan trong thư mục trước 2026-10-08 không backfill.
- Mỗi `ID` trong bảng có mục riêng trong `plan.md` `### Task <số>: <tên>` (hoặc `### <ID>: <tên>`), kể cả task duyệt / review /
  nghiệm thu. Mục có ít nhất một dòng mô tả việc và tiêu chí xong (tiêu chí = lệnh verify theo R-092; task duyệt / review
  không có lệnh thì nêu điều kiện kiểm được). Công cụ đọc tiến độ lấy nội dung task từ mục này.
- **Ô Trạng thái** mở đầu bằng đúng một từ khoá: `TODO` · `DOING` · `CHỜ-USER` · `BLOCKED` · `DONE` · `SKIP`.
  Ghi chú sau `—`; sha commit trong backtick. Vd ``DONE — `abc1234` · R1 · F0``.
- Chuyển trạng thái — sửa bảng **ngay** lúc xảy ra (ghi file); khi chạy plan ô đi chung commit của task (`subagent-driven-development` › `chay-plan.md` §3), không commit riêng mỗi lần đổi:

  | Sang | Khi | Ô ghi |
  |---|---|---|
  | `TODO` | task mới vào plan, chưa ai đụng; USER trả về task đã `DONE` (`chay-plan.md` §4) | `TODO` · trả về: `TODO — trả về: <lý do>` |
  | `DOING` | **trước** lần đọc code / sửa file đầu tiên của task; cũng là trạng thái giữ khi verify đỏ (không có `FAIL`) | `DOING` · verify đỏ: `DOING — <lý do>` |
  | `CHỜ-USER` | cần USER duyệt hoặc quyết mới đi tiếp; USER trả lời → về `DOING` | `CHỜ-USER — <cần quyết gì>` (không viết `DOING — chờ…`) |
  | `BLOCKED` | kẹt vì thứ ngoài tầm task (dep chưa xong, ngoài scope, môi trường); hết kẹt → về `DOING` | `BLOCKED — <kẹt vì gì>` |
  | `DONE` | verify xanh, có bằng chứng; không bằng chứng → chưa DONE | ``DONE — `sha` · R<n> · F<n>`` hoặc `DONE — PASS <lệnh verify>` |
  | `SKIP` | USER bỏ task, hoặc task thành thừa | `SKIP — <lý do>` |

  Không nhảy thẳng `TODO` → `DONE`: công cụ đọc tiến độ mất task đang chạy.
- **Khi chạy:** front-matter `progress.md` có `chay_tu` (`HEAD` lúc bắt đầu chạy lần đầu, không ghi đè — mốc review cuối)
  và `plan_duyet` (`HEAD` lúc USER duyệt plan, `plan.md` đã commit, sạch). Chỉ sửa ô Trạng thái và các mục dưới bảng. Sửa
  cột khác hoặc sửa `plan.md` = đổi plan → dừng; USER duyệt rồi ghi lại `plan_duyet`. Ô `DOING` ghi `DOING — base <sha>`.
- Checkbox `- [ ]` trong thân task (nếu có) là bước con; máy không đọc. Tiến độ chỉ nằm ở bảng. Không tick
  khi chạy: `plan.md` đã duyệt không sửa (bảng R-092).

**Vì sao:** các plan cũ ghi tiến độ mỗi file một kiểu, phần lớn không ghi. Không công cụ nào đọc được tiến độ
của phiên (2026-10-03). Bảng nằm trong `plan.md` thì mỗi lần đổi trạng thái là sửa file đã duyệt,
lịch sử git lẫn hai loại thay đổi (2026-10-07).

## R-133 · Mức rủi ro trong front-matter `intent.md`, hiện vật bắt buộc theo mức

- `intent.md` mới mở đầu bằng front-matter có khoá `muc_rui_ro: LOW|MEDIUM|HIGH|CRITICAL` (mức R-117, chữ hoa, một
  giá trị). Lý do xếp mức ghi ở thân; thân không ghi lại mức (R-074).
- Task có thư mục hiện vật phải đủ:

  | Điều kiện | Bắt buộc |
  |---|---|
  | task có thư mục hiện vật | `intent.md` |
  | `muc_rui_ro` HIGH · CRITICAL | thêm `plan.md` + `progress.md` (bảng R-132) + `rollback*` (file `rollback.md` hoặc thư mục `rollback/`) |
  | thư mục hiện vật có file `*.sql` | `rollback*`, bất kể mức |

- Task từ MEDIUM, task có plan và task ghi `research.md` có thư mục hiện vật và `intent.md`. Task LOW không có plan (R-117: typo, rename nội bộ, comment / format, docs nội bộ) không bắt thư mục hiện vật: thân commit message nêu vấn đề và cái không làm. Giữa chừng thấy nội dung từ MEDIUM → dừng, tạo `intent.md` rồi làm tiếp. Task chỉ đọc, không ghi file → không có.
- Ngoại lệ cấu hình dùng chung của R-117 → không bắt `plan.md` / `progress.md`; `rollback*` vẫn bắt buộc.
- Không backfill intent cũ.

**Vì sao:** mức rủi ro chỉ nằm trong thân intent, mỗi file ghi một kiểu, máy không đọc được. Rollback nằm lẫn trong
plan nên không kiểm được có hay không (2026-10-03).

## R-074 · Bắt buộc

- **Một fact một chỗ.** File khác nhắc tới thì trỏ link, không chép lại. Thấy cùng thông tin ở 2 file → gộp về
  file chủ, file kia trỏ sang.
- **Luôn ghi nguồn.** Mục `Nguồn` cuối file: ai nói (vai trò), file gốc nào, ngày nào (YYYY-MM-DD). Không có
  nguồn = không phải fact.
- **Đánh dấu mức chắc chắn** inline: `**[Đã xác nhận]**` (có nguồn kiểm chứng được) · `**[Giả định]**` (suy
  luận, chưa ai xác nhận) · `**[TODO]**` (chỗ trống — ghi rõ cần hỏi ai / cần file nào).

Front-matter, template, tên file… là quy ước riêng từng project — khai ở skill docs local, **trừ** khung heading `intent.md` (R-092) và các khoá chung của kit trong `intent.md`: `muc_rui_ro` (R-133), `trang_thai` (R-092), `hang_muc` · `module` · `tieu_chi` · `xong_luc` (R-171, `lo-trinh.md`).

## R-075 · Cấm

- **Không bịa.** Không tự nghĩ ra tên biểu mẫu, số hiệu văn bản, thời hạn xử lý, điều khoản, con số.
  Chưa biết → `**[TODO]**`.
- **Không dán nguyên output convert** (markitdown/OCR). Đọc, chắt lọc, viết lại.
- **Không viết lại lịch sử.** Tài liệu hết hiệu lực → đánh dấu lỗi thời và trỏ sang bản mới; không xoá lặng lẽ.
- **Không mô tả code như thể là nghiệp vụ.** Đọc code để đối chiếu thì ghi rõ "hiện hệ thống đang làm X" kèm
  đường dẫn file, tách khỏi "quy định yêu cầu Y".

## R-076 · Khi sửa tài liệu đã có

Cập nhật **tại chỗ**, không tạo file `-v2`. Bump ngày cập nhật trong front-matter, ghi rõ phần nào
đổi. Đổi tên file thì sửa luôn entry trong bản đồ tài liệu của project (ví dụ `docs/INDEX.md`).

## R-077 · Liên quan

- `references/data-sensitivity.md` — rà trước khi ghi và trước khi commit (bắt buộc).
- Project thường có một bản đồ tài liệu (ví dụ `docs/INDEX.md`): mọi file mới phải có 1 dòng ở đó.
