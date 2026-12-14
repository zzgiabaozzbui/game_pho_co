import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hanoi Pixel Quest — Một Hà Nội, Ngàn ô ký ức",
  description: "Chạm vào từng góc phố, khám phá ngàn câu chuyện văn hóa & ẩm thực Hà Nội",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased">{children}</body>
    </html>
  );
}
