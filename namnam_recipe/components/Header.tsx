import { Suspense } from "react";
import Logo from "./Logo";
import AddMenu from "./AddMenu";
import BackButton from "./BackButton";
import MobileMenu from "./MobileMenu";
import UserGreeting from "./UserGreeting";

export default function Header() {
  return (
    <header className="sticky top-0 z-10 bg-[var(--surface)] shadow-[var(--shadow-nav)]">
      {/* 휴대폰: 로고는 아이콘만, 좌우 여백·버튼 간격을 좁혀 한 줄에 들어가게 함 */}
      <div className="mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between gap-3 px-4 sm:px-5">
        <Logo compact />
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {/* 로그인 정보는 쿠키에서 읽으므로 Suspense로 감쌈 (페이지의 나머지는 미리 만들어 둔 그대로 표시) */}
          <Suspense fallback={null}>
            <UserGreeting />
          </Suspense>
          {/* 버튼들은 usePathname으로 표시 여부를 정하므로 Suspense로 감쌈 (Sidebar 주석 참고) */}
          <Suspense fallback={null}>
            {/* 데스크톱(1024px 이상): "+" 버튼에 마우스를 올리면 "+ 카테고리", "+ 레시피"가 아래로 나타남 */}
            <AddMenu />
            <BackButton />
            {/* 모바일·태블릿(1024px 미만): 햄버거 메뉴에 "+ 카테고리", "+ 레시피", "로그아웃" */}
            <MobileMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
