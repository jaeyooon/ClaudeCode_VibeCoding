import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { UserDataProvider } from "@/contexts/UserDataProvider";
import { createPageMetadata, SITE_NAME } from "@/app/lib/metadata";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 파비콘은 app/favicon.ico 파일 컨벤션으로 자동 등록된다
export const metadata: Metadata = {
  ...createPageMetadata({ path: "/" }),
  // og:image 등 상대 경로를 절대 URL로 만들 때 사용할 기준 주소
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: {
    template: `%s | ${SITE_NAME}`,
    default: SITE_NAME,
  },
  applicationName: SITE_NAME,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <UserDataProvider>{children}</UserDataProvider>
      </body>
    </html>
  );
}
