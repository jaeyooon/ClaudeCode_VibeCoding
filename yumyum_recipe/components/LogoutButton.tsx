"use client";

import { useState, useTransition } from "react";
import { LogoutIcon } from "./icons";
import Toast, { type ToastMessage } from "./Toast";

/** 사용자 메뉴(UserMenu) 안의 로그아웃 버튼. 누르면 실제로 로그아웃하고 로그인 페이지로 이동 */
export default function LogoutButton() {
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
      <button type="button" onClick={logout} disabled={pending} className="hover-menu-item">
        <LogoutIcon />
        {pending ? "로그아웃 중…" : "로그아웃"}
      </button>
    </>
  );
}
