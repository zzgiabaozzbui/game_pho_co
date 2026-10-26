import type { Metadata } from "next";
import { SITE } from '@/content/tour';
import "./globals.css";

export const metadata: Metadata = {
  title: "Ký hoạ phố nghề — Giải mã Hà Thành",
  description: SITE.message,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=VT323&subset=vietnamese&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased font-pixel">{children}</body>
    </html>
  );
}
