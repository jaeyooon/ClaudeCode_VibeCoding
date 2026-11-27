import { Suspense, type ReactNode } from "react";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import { getCategories } from "@/lib/categories";

/** 헤더·사이드바가 있는 일반 페이지 레이아웃 (인덱스, 카테고리, 레시피 등록·상세) */
export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      {/* 휴대폰은 여백을 줄이고, 태블릿(md) 이상에서 사이드바를 왼쪽 세로 메뉴로 */}
      <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-5 px-4 pt-6 pb-16 sm:gap-7 sm:px-5 sm:pt-9 md:flex-row">
        {/* 카테고리는 로그인한 유저의 것만 불러오므로(쿠키 확인) Suspense로 감쌈. 그동안 빈 사이드바를 보여 줌 */}
        <Suspense fallback={<Sidebar categories={[]} />}>
          <UserSidebar />
        </Suspense>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </>
  );
}

async function UserSidebar() {
  return <Sidebar categories={await getCategories()} />;
}
