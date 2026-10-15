"use client";

import { useCallback, useState } from "react";
import LogoutIcon from "@/components/LogoutIcon";
import Toast from "@/components/Toast";
import { createClient } from "@/utils/supabase/client";

const supabase = createClient();

export default function LogoutButton() {
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const closeToast = useCallback(() => setError(null), []);

  const handleLogout = async () => {
    if (isPending) return;
    setIsPending(true);

    const { error } = await supabase.auth.signOut();
    if (error) {
      setError("로그아웃에 실패했습니다. 잠시 후 다시 시도해주세요.");
      setIsPending(false);
      return;
    }

    // 폴더·링크 컨텍스트에 남은 이전 사용자 데이터를 비우기 위해
    // 클라이언트 라우팅 대신 페이지를 새로 불러온다
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/login");
  };

  return (
    <>
      {error && <Toast message={error} onClose={closeToast} />}
      <button
        type="button"
        onClick={handleLogout}
        disabled={isPending}
        className="nav-item logout-btn flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-[var(--text-sub)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <LogoutIcon size={16} />
        로그아웃
      </button>
    </>
  );
}
