import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import "./globals.css";
import { STORE_NAMES, IS_SINGLE_STORE } from "@/lib/storeAccents";

const notoSansKR = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-noto-sans-kr",
  display: "swap",
});

// 제목·핵심 숫자에 쓰는 명조체 (매장관리 프로그램과 같은 글꼴)
const notoSerifKR = Noto_Serif_KR({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-noto-serif-kr",
  display: "swap",
});

export const metadata: Metadata = {
  title: "해율푸드 방문여권",
  // 카카오톡 등에 링크를 보낼 때 보이는 소개 문구
  description: IS_SINGLE_STORE
    ? `자연의 흐름을 맛으로 전하다. ${STORE_NAMES[0]} 방문여권입니다.`
    : "음식은 달라도, 정성은 같습니다. 해율만두전골·곤드레밥집·정담명가 남원추어탕 방문여권입니다.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "해율여권",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // 글씨가 작게 느껴지는 손님이 두 손가락으로 확대할 수 있도록 확대를 막지 않습니다.
  themeColor: "#2D5A3D",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${notoSansKR.variable} ${notoSerifKR.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#FAFAF5] text-[#2C2C2C] font-[family-name:var(--font-noto-sans-kr)] antialiased">
        {children}
      </body>
    </html>
  );
}
