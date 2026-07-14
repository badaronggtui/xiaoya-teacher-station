import type { Metadata } from "next";
import { Noto_Sans_SC, Outfit, Caveat } from "next/font/google";
import "./globals.css";

const notoSansSC = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans-sc",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-outfit",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "小芽教师智能体工作站",
  description: "用 AI 重新定义备课与教学",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="zh-CN"
      className={`${notoSansSC.variable} ${outfit.variable} ${caveat.variable}`}
    >
      <body className="font-sans bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
