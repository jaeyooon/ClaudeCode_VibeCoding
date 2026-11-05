import type { Metadata } from "next";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import { getCategories } from "@/lib/categories";
import "./globals.css";

export const metadata: Metadata = {
  title: "My Recipe",
  description: "나만의 요리 레시피 모음",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const categories = await getCategories();

  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-[var(--bg)] text-[var(--text)]">
        <Header />
        <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-7 px-5 pt-9 pb-16 md:flex-row">
          <Sidebar categories={categories} />
          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
