import { Suspense } from "react";
import Logo from "./Logo";
import AddCategoryButton from "./AddCategoryButton";
import AddRecipeButton from "./AddRecipeButton";
import BackButton from "./BackButton";

export default function Header() {
  return (
    <header className="sticky top-0 z-10 bg-[var(--surface)] shadow-[var(--shadow-nav)]">
      <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between px-5">
        <Logo />
        <div className="flex items-center gap-2">
          {/* 버튼들은 usePathname으로 표시 여부를 정하므로 Suspense로 감쌈 (Sidebar 주석 참고) */}
          <Suspense fallback={null}>
            <AddCategoryButton />
            <AddRecipeButton />
            <BackButton />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
