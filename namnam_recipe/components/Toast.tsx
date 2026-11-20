"use client";

import { useEffect, useEffectEvent, useSyncExternalStore } from "react";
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

const noopSubscribe = () => () => {};

/** 화면 중앙 상단에 잠깐 나타나는 오류 알림 */
export default function Toast({ toast, onClose, duration = 3000 }: ToastProps) {
  const close = useEffectEvent(onClose);
  // 서버 렌더링 중에는 document가 없으므로, 브라우저에서 화면이 뜬 뒤에만 그림
  // (페이지가 처음부터 오류 토스트를 띄우는 경우: 카카오 로그인 실패 후 돌아온 로그인 페이지)
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(close, duration);
    return () => clearTimeout(timer);
  }, [toast, duration]);

  if (!toast || !mounted) return null;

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
