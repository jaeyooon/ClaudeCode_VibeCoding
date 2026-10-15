"use client";

import { useEffect } from "react";

const TOAST_DURATION_MS = 3000;

export default function Toast({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  // 일정 시간이 지나면 자동으로 닫는다
  useEffect(() => {
    const timer = setTimeout(onClose, TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      role="alert"
      className="toast fixed left-1/2 top-6 z-50 w-max max-w-[calc(100%-32px)] -translate-x-1/2 rounded-md bg-[var(--error)] px-4 py-2.5 text-sm font-medium text-white"
    >
      {message}
    </div>
  );
}
