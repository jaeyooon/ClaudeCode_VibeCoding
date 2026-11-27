"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Category } from "@/lib/recipes";
import CategoryModal from "@/components/category/CategoryModal";
import DeleteCategoryModal from "@/components/category/DeleteCategoryModal";
import { PencilIcon, PlusIcon, TrashIcon } from "@/components/ui/icons";

type LinkProps = { href: string; label: string; className?: string };

/**
 * usePathname은 빌드 때 몰랐던 경로(새로 추가한 카테고리 페이지 등)에서 멈추므로 Suspense로 감쌈.
 * 그동안에는 강조 없는 링크를 먼저 보여 줌.
 */
function SidebarLink(props: LinkProps) {
  return (
    <Suspense fallback={<SidebarLinkView {...props} active={false} />}>
      <ActiveSidebarLink {...props} />
    </Suspense>
  );
}

function ActiveSidebarLink(props: LinkProps) {
  return <SidebarLinkView {...props} active={usePathname() === props.href} />;
}

function SidebarLinkView({ href, label, active, className = "" }: LinkProps & { active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`nav-item block whitespace-nowrap rounded-[var(--radius-button)] px-4 py-2.5 text-[15px] font-bold ${className}`}
    >
      {label}
    </Link>
  );
}

const actionButtonClass = "nav-action flex h-7 w-7 items-center justify-center rounded-[8px]";

export default function Sidebar({ categories }: { categories: Category[] }) {
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  return (
    <aside className="shrink-0 md:w-[200px]">
      {/* 태블릿·데스크톱: 카테고리가 많아도 화면 좌측 하단의 개인정보 처리방침 링크를 가리지 않도록 높이 제한 */}
      <nav className="card flex gap-1 overflow-x-auto p-2 md:sticky md:top-[92px] md:max-h-[calc(100dvh-92px-64px)] md:flex-col md:overflow-y-auto md:p-3">
        {/* 데스크톱 세로 메뉴의 제목 + 카테고리 추가 버튼 (모바일 가로 목록에서는 숨김 → 햄버거 메뉴의 "+ 카테고리") */}
        <div className="hidden items-center justify-between pt-0.5 pr-1.5 pb-1.5 pl-4 md:flex">
          <p className="text-[13px] font-bold text-[var(--text-sub)]">카테고리</p>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            aria-label="카테고리 추가"
            title="카테고리 추가"
            aria-haspopup="dialog"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] text-[var(--text-sub)] transition-colors hover:bg-[var(--tag-bg)] hover:text-[var(--accent-text)]"
          >
            <PlusIcon />
          </button>
        </div>
        <SidebarLink href="/" label="전체" />
        <ul className="flex gap-1 md:flex-col">
          {categories.map((category) => (
            // 데스크톱 세로 메뉴: 마우스를 올리면(또는 키보드 포커스 시) 오른쪽에 수정·삭제 버튼이 나타남.
            // 모바일 가로 목록에서는 숨김 → 카테고리 페이지 제목 오른쪽 버튼(CategoryActions)으로 수정·삭제
            <li key={category.id} className="nav-row relative flex items-center">
              <SidebarLink href={`/category/${category.id}`} label={category.name} className="md:flex-1 md:pr-[72px]" />
              <div className="hidden gap-0.5 md:absolute md:flex md:top-1/2 md:right-1.5 md:-translate-y-1/2">
                <button
                  type="button"
                  onClick={() => setEditTarget(category)}
                  aria-label={`${category.name} 카테고리 수정`}
                  title="수정"
                  aria-haspopup="dialog"
                  className={actionButtonClass}
                >
                  <PencilIcon />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(category)}
                  aria-label={`${category.name} 카테고리 삭제`}
                  title="삭제"
                  aria-haspopup="dialog"
                  className={`${actionButtonClass} nav-action-danger`}
                >
                  <TrashIcon />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </nav>
      {/*
        태블릿·데스크톱: 화면 좌측 하단에 고정. 가로 위치는 콘텐츠 영역(최대 1120px, 좌우 여백 20px)의 왼쪽 끝 = 사이드바 열에 맞춤.
        모바일에서는 숨김 → 햄버거 메뉴(MobileMenu)의 로그아웃 아래
      */}
      <Link
        href="/privacy"
        className="fixed bottom-6 left-[max(20px,calc((100vw_-_1120px)/2_+_20px))] hidden pl-7 text-[13px] text-[var(--text-sub)] hover:underline md:block"
      >
        개인정보 처리방침
      </Link>
      <CategoryModal open={addOpen} onClose={() => setAddOpen(false)} />
      <CategoryModal open={editTarget !== null} category={editTarget} onClose={() => setEditTarget(null)} />
      <DeleteCategoryModal category={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </aside>
  );
}
