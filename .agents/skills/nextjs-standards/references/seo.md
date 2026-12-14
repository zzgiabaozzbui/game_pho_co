# SEO kỹ thuật

<!-- Rút ý từ github.com/AgriciDaniel/claude-seo · skills/seo-technical/ (MIT, © 2026 agricidaniel), commit 6be93f4; đối chiếu tài liệu Google bên dưới. -->

- Title, description, canonical, meta robots, Open Graph đặt bằng Metadata API (`metadata` / `generateMetadata`;
  Pages Router: `next/head` trong HTML server trả về). Không dùng JS phía client để đổi canonical hay gỡ `noindex`:
  Google có thể bỏ render khi gặp `noindex`, và canonical đổi bằng JS có thể không khớp bản HTML.
- Trang công khai cần index: ưu tiên Server Component, SSR hoặc SSG. Nội dung chỉ render phía client dành cho trang
  sau đăng nhập.
- Trang lỗi trả đúng mã (App Router `notFound()`; Pages Router `notFound: true`). Trang mã khác 200 có thể không được
  render, nên không đặt nội dung cần index ở đó.
- Phân trang và điều hướng dùng `<Link href>` crawler đi theo được; mỗi trang phân trang có canonical trỏ về chính nó,
  không trỏ về trang 1.
- Sitemap, robots: App Router dùng `app/sitemap.ts`, `app/robots.ts` sinh từ nguồn route thật; Pages Router tra tài
  liệu đúng phiên bản.
- JSON-LD: thẻ `<script type="application/ld+json">` trong component render phía server.

Nguồn: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics ·
https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading ·
https://nextjs.org/docs/app/api-reference/functions/generate-metadata
