import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "创作助手 - AI内容创作工具",
  description: "AI驱动的小红书和公众号内容创作助手",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  );
}
