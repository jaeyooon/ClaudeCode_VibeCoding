"use client";

import { useState } from "react";
import Link from "next/link";
import CategoryModal from "./CategoryModal";
import HoverMenu from "./HoverMenu";
import { PlusIcon } from "./icons";
import { useAddActions } from "./useAddActions";

/**
 * 데스크톱(1024px 이상) 헤더의 "+" 버튼.
 * 마우스를 올리면(터치는 누르면) 아래에 "+ 카테고리", "+ 레시피"가 위아래로 나타남.
 * 모바일·태블릿에서는 햄버거 메뉴(MobileMenu)가 대신함.
 */
export default function AddMenu() {
  const { showCategory, showRecipe } = useAddActions();
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  if (!showCategory && !showRecipe) return null;

  const itemClass = "btn w-full justify-start px-4 py-2.5 text-[14px] whitespace-nowrap";

  return (
    <>
      <HoverMenu
        align="end"
        className="hidden shrink-0 lg:block"
        triggerLabel="추가하기"
        triggerClassName="btn btn-primary h-9 w-9 shrink-0 p-0"
        trigger={<PlusIcon />}
      >
        {(close) => (
          <div className="flex flex-col gap-1.5">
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
          </div>
        )}
      </HoverMenu>
      {/* 모달은 메뉴 바깥에 그림: 메뉴가 닫히며 숨겨져도 모달은 계속 보이도록 */}
      <CategoryModal open={categoryModalOpen} onClose={() => setCategoryModalOpen(false)} />
    </>
  );
}
