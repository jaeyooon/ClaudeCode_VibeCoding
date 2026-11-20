"use client";

import { useEffect, useRef, type ReactNode } from "react";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  /** 제목 요소의 id (스크린리더용) */
  labelledBy: string;
  children: ReactNode;
};

/**
 * 화면 가운데에 뜨는 공통 모달 틀 (네이티브 <dialog>: ESC 닫기·포커스 가두기 기본 지원).
 * 내용(children)은 열려 있을 때만 그려서, 열 때마다 입력값·에러가 초기화됨.
 */
export default function Modal({ open, onClose, labelledBy, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      // 바깥(배경) 클릭 시 닫기
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-labelledby={labelledBy}
      className="modal card m-auto w-[calc(100%-40px)] max-w-[400px] p-0"
    >
      {open && children}
    </dialog>
  );
}
