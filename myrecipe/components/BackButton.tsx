"use client";

import { usePathname, useRouter } from "next/navigation";

export default function BackButton() {
  const pathname = usePathname();
  const router = useRouter();

  // 레시피 상세 페이지(/recipes/...)에서만 표시
  if (!pathname.startsWith("/recipes/")) return null;

  function goBack() {
    // 링크로 바로 들어와 이전 기록이 없으면 인덱스로 이동
    if (window.history.length > 1) router.back();
    else router.push("/");
  }

  return (
    <button type="button" onClick={goBack} className="btn btn-secondary shrink-0 px-3 py-2 text-[14px] whitespace-nowrap sm:px-4">
      뒤로 가기
    </button>
  );
}
