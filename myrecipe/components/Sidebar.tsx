"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Category } from "@/lib/recipes";
import CategoryModal from "./CategoryModal";
import DeleteCategoryModal from "./DeleteCategoryModal";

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

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function PencilIcon() {
  return (
    <Icon>
      <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
      <path d="m15 5 4 4" />
    </Icon>
  );
}

function TrashIcon() {
  return (
    <Icon>
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </Icon>
  );
}

const actionButtonClass = "nav-action flex h-7 w-7 items-center justify-center rounded-[8px]";

export default function Sidebar({ categories }: { categories: Category[] }) {
  const [editTarget, setEditTarget] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  return (
    <aside className="shrink-0 md:w-[200px]">
      <nav className="card flex gap-1 overflow-x-auto p-2 md:sticky md:top-[92px] md:flex-col md:p-3">
        <p className="hidden px-4 pt-1 pb-2 text-[13px] font-bold text-[var(--text-sub)] md:block">카테고리</p>
        <SidebarLink href="/" label="전체" />
        <ul className="flex gap-1 md:flex-col">
          {categories.map((category) => (
            // 마우스를 올리면(또는 키보드 포커스 시) 오른쪽에 수정·삭제 버튼이 나타남
            <li key={category.id} className="nav-row relative">
              <SidebarLink href={`/category/${category.id}`} label={category.name} className="pr-[72px]" />
              <div className="absolute top-1/2 right-1.5 flex -translate-y-1/2 gap-0.5">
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
      <CategoryModal open={editTarget !== null} category={editTarget} onClose={() => setEditTarget(null)} />
      <DeleteCategoryModal category={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </aside>
  );
}
