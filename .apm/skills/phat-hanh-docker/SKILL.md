---
name: phat-hanh-docker
description: "Build Docker image của web/ và đẩy lên Docker Hub baodevone/h2q_solution, cập nhật tag trong docker-compose.yml. Dùng khi USER nói \"build image\", \"đẩy image\", \"push docker\", \"ra bản docker\", \"lên bản phoco-web\", \"deploy bản mới\"."
---

# Phát hành Docker image của `web/`

Đích duy nhất: `docker.io/baodevone/h2q_solution`, tag `phoco-web.v.<major>.<minor>` — tag đang dùng nằm ở `image:` của service `app` trong `docker-compose.yml`. Không đẩy lên repo / tag khác, không dùng `latest`.

`web/Dockerfile` **không build Next.js** — nó chép `web/.next/standalone`, `web/.next/static`, `web/public` và **`web/dev.db`** (DB seed sẵn) từ máy. Vì vậy phải build trên máy trước, và DB trong image là đúng file `web/dev.db` lúc build.

## 1 · Chuẩn bị

1. Docker chạy: `docker info` thoát 0. Không → báo USER mở Docker Desktop, dừng.
2. Working tree: `git status --short web/ docker-compose.yml` — có thay đổi chưa commit → hỏi USER có đóng vào image không (R-114).
3. Tag mới: đọc tag hiện tại trong `docker-compose.yml`, đề xuất tăng `minor` (vd `v.1.4` → `v.1.5`); hỏi USER chốt. Kiểm tag chưa có trên Hub: `docker manifest inspect baodevone/h2q_solution:<tag>` phải báo không tìm thấy — đã có thì dừng, không ghi đè tag đã đẩy.
4. DB đóng gói: liệt kê số dòng từng bảng của `web/dev.db` (node + `better-sqlite3` trong `web/`). Bảng người chơi / phiên / check-in / mở rương có dữ liệu → báo USER và hỏi: giữ, hay làm sạch (xoá `web/dev.db` rồi `npm run db:seed`). Không tự xoá `dev.db`.

## 2 · Build

Trong `web/`, dừng ở lệnh đầu tiên thất bại:

```bash
npm run lint ; npm run typecheck ; npm run test   # cả ba thoát 0 mới đi tiếp
npm run build                                     # sinh .next/standalone
cd .. ; docker compose build app                  # gắn tag theo image: trong compose
```

Trước `docker compose build`, sửa `image:` của service `app` trong `docker-compose.yml` sang tag mới.

## 3 · Kiểm image trước khi đẩy

```bash
docker run -d --name phoco-smoke -p 3999:3000 -v phoco_smoke:/data baodevone/h2q_solution:<tag>
curl -fsS -o /dev/null -w "%{http_code}\n" http://localhost:3999/            # 200
curl -fsS -o /dev/null -w "%{http_code}\n" http://localhost:3999/api/state   # không phải 5xx
docker logs phoco-smoke | tail -20                                           # không có lỗi khởi động / Prisma
docker rm -f phoco-smoke ; docker volume rm phoco_smoke
```

Lỗi → sửa nguyên nhân, build lại; không đẩy image chưa qua bước này.

## 4 · Đẩy

1. Hỏi USER trước khi đẩy (R-015) — nêu đúng `baodevone/h2q_solution:<tag>`.
2. `docker push baodevone/h2q_solution:<tag>`. Báo lỗi xác thực → nhờ USER tự chạy `docker login` (agent không nhập mật khẩu / token, R-009).
3. Kiểm: `docker manifest inspect baodevone/h2q_solution:<tag>` thoát 0.
4. Commit riêng `docker-compose.yml`: `chore(docker): bump image to phoco-web.v.<x.y>` theo `git-workflow`.

## Ngoài phạm vi

- Kéo bản mới về server (`docker compose pull app ; docker compose up -d app` trên server) — chỉ hướng dẫn, USER tự chạy.
- `ADMIN_PASSWORD`, `SESSION_SECRET` trong `Dockerfile` là giá trị demo; production đặt qua biến môi trường của compose, không sửa trong skill này.
- `side-projects/` có Dockerfile riêng, không thuộc skill này.
