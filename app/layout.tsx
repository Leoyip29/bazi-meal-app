import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "食序｜八字餐食推薦",
  description: "輸入出生資料，取得以確認命盤為基礎的文化餐食建議。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
