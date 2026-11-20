"use client";

import HoverMenu from "./HoverMenu";
import { UserIcon } from "./icons";
import LogoutButton from "./LogoutButton";

/**
 * 헤더의 사용자 이름.
 *  - 데스크톱(1024px 이상): 이름에 마우스를 올리면(터치는 누르면) 바로 아래에 로그아웃 메뉴
 *  - 모바일·태블릿: 이름만 표시 (로그아웃은 햄버거 메뉴 MobileMenu에 있음)
 */
export default function UserMenu({ name, email }: { name: string; email: string }) {
  const label = (
    <>
      <span className="shrink-0 text-[var(--accent-text)]">
        <UserIcon />
      </span>
      {/* 이름에 노란 형광펜 표시 (globals.css .highlighter) */}
      <span className="highlighter truncate">{name}님</span>
    </>
  );
  const labelClass = "flex min-w-0 items-center gap-1.5 py-2 text-[14px] font-bold text-[var(--text)]";

  return (
    <>
      {/* 모바일·태블릿: 이름만 (긴 이름은 말줄임) */}
      <span className={`${labelClass} mr-1 max-w-[160px] sm:mr-2 sm:max-w-[200px] lg:hidden`} title={email}>
        {label}
      </span>

      {/* 데스크톱: 마우스를 올리면 바로 아래에 로그아웃 */}
      <HoverMenu
        className="mr-2 hidden min-w-0 lg:block"
        triggerTitle={email}
        triggerClassName={`${labelClass} max-w-[200px] cursor-pointer`}
        trigger={label}
      >
        {() => <LogoutButton />}
      </HoverMenu>
    </>
  );
}
