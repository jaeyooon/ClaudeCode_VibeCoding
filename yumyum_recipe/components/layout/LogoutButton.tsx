"use client";

import { useState, useTransition } from "react";
import { LogoutIcon } from "@/components/ui/icons";
import Toast, { type ToastMessage } from "@/components/ui/Toast";

/**
 * 로그아웃 버튼. 누르면 실제로 로그아웃하고 로그인 페이지로 이동.
 * inline: 태블릿·데스크톱 헤더의 사용자 이름 옆에 놓는 작은 버튼 (기본은 햄버거 메뉴 안의 한 줄 항목)
 */
export default function LogoutButton({ inline = false }: { inline?: boolean }) {
  const [pending, startTransition] = useTransition();
  const [toast, setToast] = useState<ToastMessage | null>(null);

  function logout() {
    startTransition(async () => {
      try {
        const res = await fetch("/api/auth/logout", { method: "POST" });
        if (res.ok) {
          // 페이지를 새로 불러와, 브라우저에 남아 있던 보호된 페이지 화면까지 비우고 로그인 페이지로 이동
          window.location.replace("/login");
          return;
        }
        setToast({ id: Date.now(), text: "로그아웃에 실패했습니다. 잠시 후 다시 시도해 주세요." });
      } catch {
        setToast({ id: Date.now(), text: "서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요." });
      }
    });
  }

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <button
        type="button"
        onClick={logout}
        disabled={pending}
        className={inline ? "hover-menu-item hover-menu-item-inline" : "hover-menu-item"}
      >
        <LogoutIcon />
        {pending ? "로그아웃 중…" : "로그아웃"}
      </button>
    </>
  );
}
