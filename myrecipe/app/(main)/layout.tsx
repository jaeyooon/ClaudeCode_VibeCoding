import type { ReactNode } from "react";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import { getCategories } from "@/lib/categories";

/** 헤더·사이드바가 있는 일반 페이지 레이아웃 (인덱스, 카테고리, 레시피 등록·상세) */
export default async function MainLayout({ children }: { children: ReactNode }) {
  const categories = await getCategories();

  return (
    <>
      <Header />
      <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-7 px-5 pt-9 pb-16 md:flex-row">
        <Sidebar categories={categories} />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </>
  );
}
