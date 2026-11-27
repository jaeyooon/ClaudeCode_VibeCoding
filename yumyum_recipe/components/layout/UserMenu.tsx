"use client";

import { usePathname } from "next/navigation";
import { UserIcon } from "@/components/ui/icons";
import LogoutButton from "./LogoutButton";

/**
 * 헤더의 사용자 이름.
 *  - 태블릿·데스크톱(768px 이상): 이름 바로 옆에 로그아웃 버튼
 *  - 모바일: 이름만 표시 (로그아웃은 햄버거 메뉴 MobileMenu에 있음)
 * 레시피 확인 페이지(/recipes/...)에서는 로그아웃 버튼을 숨김 (헤더에 "뒤로 가기"가 대신 나옴).
 * usePathname을 쓰지만 UserGreeting이 Suspense 안에서 그리므로 따로 감싸지 않아도 됨
 */
export default function UserMenu({ name, email }: { name: string; email: string }) {
  const showLogout = !usePathname().startsWith("/recipes/");
  const label = (
    <>
      {/* flex: 아이콘(svg)이 글자 기준선에 붙어 위로 뜨지 않고 이름과 수직 중앙에 오도록 */}
      <span className="flex shrink-0 text-[var(--accent-text)]">
        <UserIcon />
      </span>
      {/* 이름에 노란 형광펜 표시 (globals.css .highlighter) */}
      <span className="highlighter truncate">{name}님</span>
    </>
  );
  const labelClass = "flex min-w-0 items-center gap-1.5 py-2 text-[14px] font-bold text-[var(--text)]";

  return (
    <>
      {/* 모바일: 이름만 (긴 이름은 말줄임) */}
      <span className={`${labelClass} mr-1 max-w-[160px] sm:mr-2 sm:max-w-[200px] md:hidden`} title={email}>
        {label}
      </span>

      {/* 태블릿·데스크톱: 이름 + 바로 옆에 로그아웃 버튼 */}
      <div className="mr-1 hidden min-w-0 items-center gap-1 md:flex">
        <span className={`${labelClass} max-w-[200px]`} title={email}>
          {label}
        </span>
        {showLogout && <LogoutButton inline />}
      </div>
    </>
  );
}
