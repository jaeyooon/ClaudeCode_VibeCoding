"use client";

import { useState } from "react";
import Link from "next/link";
import CategoryModal from "./CategoryModal";
import HoverMenu from "./HoverMenu";
import { MenuIcon } from "./icons";
import LogoutButton from "./LogoutButton";
import { useAddActions } from "./useAddActions";

/**
 * 모바일·태블릿(1024px 미만) 헤더 오른쪽 끝의 햄버거 메뉴.
 * 누르면 "+ 카테고리", "+ 레시피", "로그아웃"이 차례로 나타남 (마우스를 올려도 열리지 않음).
 * 데스크톱에서는 숨기고 "+" 메뉴(AddMenu)와 사용자 메뉴(UserMenu)가 대신함.
 */
export default function MobileMenu() {
  const { showCategory, showRecipe } = useAddActions();
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);

  const itemClass = "btn w-full justify-start px-4 py-2.5 text-[14px] whitespace-nowrap";

  return (
    <>
      <HoverMenu
        align="end"
        openOnHover={false}
        className="shrink-0 lg:hidden"
        triggerLabel="메뉴"
        triggerClassName="btn btn-secondary h-9 w-9 shrink-0 p-0"
        trigger={<MenuIcon />}
      >
        {(close) => (
          <div className="flex min-w-[168px] flex-col gap-1.5">
            {showCategory && (
              <button
                type="button"
                onClick={() => {
                  close();
                  setCategoryModalOpen(true);
                }}
                aria-haspopup="dialog"
                className={`${itemClass} btn-secondary`}
              >
                + 카테고리
              </button>
            )}
            {showRecipe && (
              <Link href="/new" onClick={close} className={`${itemClass} btn-primary`}>
                + 레시피
              </Link>
            )}
            {/* 추가 버튼들과 로그아웃 사이 구분선 */}
            {(showCategory || showRecipe) && <hr className="my-0.5 border-[var(--border)]" />}
            <LogoutButton />
          </div>
        )}
      </HoverMenu>
      {/* 모달은 메뉴 바깥에 그림: 메뉴가 닫히며 숨겨져도 모달은 계속 보이도록 */}
      <CategoryModal open={categoryModalOpen} onClose={() => setCategoryModalOpen(false)} />
    </>
  );
}
