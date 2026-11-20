"use client";

import { useEffect, useEffectEvent } from "react";
import { createPortal } from "react-dom";

export type ToastMessage = {
  /** 같은 문구를 다시 띄울 때도 새로 보이도록 매번 다른 값 */
  id: number;
  text: string;
};

type ToastProps = {
  toast: ToastMessage | null;
  onClose: () => void;
  /** 자동으로 사라지기까지의 시간 (ms) */
  duration?: number;
};

/** 화면 중앙 상단에 잠깐 나타나는 오류 알림 */
export default function Toast({ toast, onClose, duration = 3000 }: ToastProps) {
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(close, duration);
    return () => clearTimeout(timer);
  }, [toast, duration]);

  if (!toast) return null;

  // body에 바로 그려서, 숨겨지거나 transform이 걸린 부모(예: 사용자 메뉴) 안에서 띄워도 화면 위쪽 가운데에 보이게 함
  return createPortal(
    <div
      key={toast.id}
      role="alert"
      className="toast fixed inset-x-0 top-5 z-50 mx-auto w-fit max-w-[calc(100%-40px)] rounded-[var(--radius-button)] bg-[var(--error)] px-5 py-3 text-center text-[14px] leading-[1.4] font-bold text-white"
    >
      {toast.text}
    </div>,
    document.body,
  );
}
