import type { ReactNode } from "react";

/** 로그인·회원가입 레이아웃: 헤더·사이드바 없이 가운데에 카드 하나 */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-5 sm:py-16">
      <div className="w-full max-w-[400px]">{children}</div>
    </main>
  );
}
