"use client";

import { useState } from "react";
import Link from "next/link";
import CategoryModal from "@/components/category/CategoryModal";
import HoverMenu from "./HoverMenu";
import { MenuIcon } from "@/components/ui/icons";
import LogoutButton from "./LogoutButton";
import { useAddActions } from "./useAddActions";

/**
 * 모바일(768px 미만) 헤더 오른쪽 끝의 햄버거 메뉴.
 * 누르면 "+ 카테고리", "로그아웃", "개인정보 처리방침"(회색 링크)이 차례로 나타남 (마우스를 올려도 열리지 않음).
 * 레시피 추가는 페이지 제목 줄의 "+ 레시피" 버튼으로 함.
 * 태블릿·데스크톱에서는 숨김: 사이드바 제목 옆 "+"가 카테고리 추가를,
 * 사용자 이름 옆 로그아웃 버튼(UserMenu)이 로그아웃을 대신함.
 * 레시피 확인 페이지(/recipes/...)에서는 메뉴 전체를 숨김 (로그아웃을 보이지 않게 하면 남는 항목이 없음).
 */
export default function MobileMenu() {
  const { showCategory, showLogout } = useAddActions();
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  if (!showLogout) return null;

  return (
    <>
      <HoverMenu
        align="end"
        openOnHover={false}
        className="shrink-0 md:hidden"
        triggerLabel="메뉴"
        triggerClassName="btn btn-secondary h-9 w-9 shrink-0 p-0"
        trigger={<MenuIcon />}
      >
        {(close) => (
          <div className="flex min-w-[168px] flex-col gap-1.5">
            {showCategory && (
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    close();
                    setCategoryModalOpen(true);
                  }}
                  aria-haspopup="dialog"
                  className="btn btn-secondary w-full justify-start px-4 py-2.5 text-[14px] whitespace-nowrap"
                >
                  + 카테고리
                </button>
                {/* "+ 카테고리"와 로그아웃 사이 구분선 */}
                <hr className="my-0.5 border-[var(--border)]" />
              </div>
            )}
            <LogoutButton />
            {/* 태블릿·데스크톱에서는 사이드바 아래에 표시 */}
            <Link
              href="/privacy"
              onClick={close}
              className="px-3 pt-1 pb-0.5 text-[13px] text-[var(--text-sub)] hover:underline"
            >
              개인정보 처리방침
            </Link>
          </div>
        )}
      </HoverMenu>
      {/* 모달은 메뉴 바깥에 그림: 메뉴가 닫히며 숨겨져도 모달은 계속 보이도록 */}
      <CategoryModal open={categoryModalOpen} onClose={() => setCategoryModalOpen(false)} />
    </>
  );
}
