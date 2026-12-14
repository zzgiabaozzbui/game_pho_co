---
name: thiet-ke-ui
description: Thiết kế giao diện trung lập stack — design system của dự án, màu và vị trí đặt component bắt buộc, trạng thái, phê bình. Dùng trước khi sửa màn hình, component, form, bảng, dashboard, landing, mobile, hoặc khi hỏi giao diện đã ổn chưa. Không dùng khi việc không đổi thứ người dùng nhìn thấy.
---

# Thiết kế giao diện

Skill chọn cách làm cho phần người dùng nhìn thấy. Luật chạm tới nó: scope (R-001..R-005) · mockup chỉ là artifact
(R-122 trên Claude) · sàn bảo mật `40-security` (PII trên UI). Lệch thì luật thắng.

## 0 · Cổng design system

Mở `00-project-<project>`, tìm dòng `Hồ sơ thiết kế:` rồi kiểm file đó tồn tại.

- Không có dòng, hoặc có dòng mà file không có → việc L2 / L3 dừng, đề xuất luồng #37 (khởi tạo design system). Việc L1
  làm tiếp với hồ sơ tạm suy từ code đang chạy, đề xuất #37 một lần trong phiên.
- USER đã từ chối #37 trong phiên → làm tiếp mọi mức với hồ sơ tạm, ghi vào báo cáo, không dừng, không hỏi lại.
- Hồ sơ có nhưng thiếu một token → đề xuất thêm token qua #37; không đặt giá trị tại chỗ.

## 1 · Xếp mức

Main quyết mức và ghi vào prompt. Prompt thiếu mức → người làm tự xếp và nêu trong báo cáo. Người làm được nâng, không
hạ mức prompt đã ghi.

| Mức | Dấu hiệu | Ví dụ biên | Làm gì |
|---|---|---|---|
| L0 | Không đổi thứ nhìn thấy | sửa logic, đổi tên biến | Không dùng skill này |
| L1 | Đổi nhỏ trong màn, component có sẵn | đổi nhãn / câu chữ trên UI · thêm cột vào bảng có sẵn · thêm field cạnh field cũ | Phần bắt buộc ở §2; theo phần tử kế bên |
| L2 | Màn mới, hoặc đổi thứ dùng chung | thêm màn từ template · đổi chỗ dùng chung bằng token có sẵn (thêm / đổi token → #37, §0) | Brief §4 + cây §3 + critic §5 |
| L3 | Dự án mới, hệ mới | giao diện cho sản phẩm chưa có hồ sơ | Qua #37 trước, rồi như L2 đầy đủ |
| P | Phê bình, không viết code | "sửa một màn trông lạ", "giao diện đã ổn chưa" | Chỉ nhìn và chấm, §5 |

## 2 · Phần bắt buộc ở mọi việc L1 trở lên

Ba phần, không bỏ dù việc nhỏ: **màu** (`references/mau-sac.md` › Áp dụng) · **vị trí đặt component**
(`references/bo-cuc-vi-tri.md`) · **trạng thái và nội dung** (`references/trang-thai-noi-dung.md`): rỗng, tải, lỗi,
quá dài, số lớn. Mặc định lấy từ hồ sơ thiết kế và phần tử kế bên. Lệch mặc định → ghi một dòng lý do vào báo cáo. Hex
ngoài file token là lỗi.

## 3 · Cây 8 tầng và mức làm

Đi từ trừu tượng tới cụ thể; bề mặt là tầng cuối. L1: thừa kế mục tiêu và phạm vi, kiểm tên khớp, giữ template và
token có sẵn, làm như field kế bên, chạy checklist polish rút gọn, so với field kế bên. L2 / L3: bảng tầng × mức ở
`references/boi-canh-va-brief.md` › Cây 8 tầng.

## 4 · Brief cho L2 trở lên

Sáu dòng, viết trước khi dựng: `references/boi-canh-va-brief.md` › Brief sáu dòng cho L2 trở lên.

## 5 · Nhìn và phê bình

Có kết quả xem được (ảnh chụp, màn chạy) → tự chấm theo rubric, tối đa 2 vòng. Việc L2 trở lên và mức P: `main` giao
`design-critic` (chấm từ ảnh `main` chụp) hoặc `design-critic-web` (mở màn chạy ở môi trường USER đã xác nhận), trước
`ux-tester`. `design-critic-web` không đọc file: `main` dán nguyên văn hồ sơ, brief và rubric `phe-binh.md` vào
prompt. Dev agent không tự giao agent khác; nó ghi đề xuất vào báo cáo. Critic là bước lọc, không thay người duyệt:
kết luận cuối do USER. Kiểm "có tồn tại" (icon, import, token) bằng máy trước khi nhờ model chấm.

## 6 · Thứ tự ưu tiên khi nguồn mâu thuẫn

Sàn cứng (WCAG 2.2 AA, bảo mật, PII) → lời USER → hồ sơ thiết kế và skill local của project → mặc định thư viện
component → quy ước nền tảng → nghiên cứu có đo → ý kiến chuyên gia.

## 7 · Mở reference

| Đang làm gì | Mở |
|---|---|
| Khởi tạo hoặc trích xuất design system, đổi design system sau v1 | `references/khoi-tao-design-system.md`; mẫu hồ sơ ở `assets/mau-ho-so-thiet-ke.md` |
| Viết brief, chọn mật độ / chữ / bo góc theo loại sản phẩm | `references/boi-canh-va-brief.md` |
| Chọn, sinh, kiểm màu; cặp tương phản | `references/mau-sac.md`; chạy `scripts/kiem-mau.mjs` khi có file token |
| Đặt nút, form, bảng, thanh công cụ, hành động chính / phụ | `references/bo-cuc-vi-tri.md` |
| Màn nghiệp vụ, dữ liệu dày, bảng, lọc, form dài | `references/man-nghiep-vu.md` |
| Trạng thái rỗng / tải / lỗi, câu chữ, số, cắt chữ | `references/trang-thai-noi-dung.md` |
| Project đã có hệ thiết kế sẵn, cần theo hoặc tiếp nhận | `references/he-thong-du-an.md` |
| Phê bình, chấm màn, tự rubric | `references/phe-binh.md`; `main` giao `design-critic` hoặc `design-critic-web` từ L2 |
| Chụp và nhìn màn, viewport, chế độ màu, kiểm bằng máy (axe, defensive CSS, squint) | `references/kiem-tra-hien-thi.md` |
| Lưới, breakpoint, chữ, khoảng cách, bóng, bo góc, icon, polish | `references/thi-giac.md` |
| Chuyển động, thời lượng, skeleton / spinner, giảm chuyển động | `references/chuyen-dong.md` |
| Form dài, nhãn, validate, điều hướng, wizard | `references/form-dieu-huong.md` |
| Hướng thị giác cho L3: 2–3 hướng, tham chiếu, tín hiệu tin cậy, dark patterns | `references/dinh-huong.md` |
| Trang công khai, landing, dịch vụ công | `references/trang-cong-khai.md` |
| Màn mobile, vùng chạm | `references/mobile.md` |

## Ngụy biện

| Nghĩ | Thật |
|---|---|
| "Việc nhỏ khỏi xem màu" | Mọi việc L1 trở lên qua §2; màu lệch là lỗi hay gặp nhất |
| "AntD mặc định là đủ" | Mặc định chỉ đứng sau hồ sơ dự án và lời USER (§6) |
| "Critic khen rồi là xong" | Critic lọc, USER duyệt (§5) |
| "Thiếu token thì đặt tạm hex" | Đề xuất token qua #37, không đặt tại chỗ (§0) |
