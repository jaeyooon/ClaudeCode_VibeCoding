"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

type HoverMenuProps = {
  /** 메뉴를 여는 버튼의 내용 */
  trigger: ReactNode;
  /** 메뉴를 여는 버튼의 클래스 */
  triggerClassName?: string;
  /** 버튼 글자가 없을 때 스크린리더·툴팁용 이름 */
  triggerLabel?: string;
  /** 버튼에 마우스를 올렸을 때 뜨는 안내 */
  triggerTitle?: string;
  /** 메뉴를 버튼의 왼쪽(start) 또는 오른쪽(end) 끝에 맞춤 */
  align?: "start" | "end";
  /** false면 마우스를 올려도 열리지 않고 눌러야만 열림 (햄버거 메뉴) */
  openOnHover?: boolean;
  className?: string;
  /** 메뉴 내용. close()로 메뉴를 닫을 수 있음 */
  children: (close: () => void) => ReactNode;
};

/**
 * 헤더용 드롭다운 메뉴 (사용자 메뉴, + 메뉴가 함께 사용).
 *  - 마우스: 버튼에 올리면 바로 아래에 표시 (globals.css .hover-menu:hover)
 *  - 터치·키보드: 버튼을 누르면 열고 닫음. 바깥을 누르거나 Esc를 누르면 닫힘
 * 주의: 메뉴가 닫히면 내용이 숨겨지므로(visibility: hidden), 모달처럼 메뉴가 닫힌 뒤에도
 *       보여야 하는 것은 메뉴 바깥에 그릴 것.
 */
export default function HoverMenu({
  trigger,
  triggerClassName = "",
  triggerLabel,
  triggerTitle,
  align = "start",
  openOnHover = true,
  className = "",
  children,
}: HoverMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`hover-menu ${openOnHover ? "" : "hover-menu-click"} ${className}`}
      data-open={open}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={triggerLabel}
        title={triggerTitle ?? triggerLabel}
        className={triggerClassName}
      >
        {trigger}
      </button>

      {/* 버튼 바로 아래 메뉴. 위쪽 여백(padding)이 버튼과 메뉴 사이를 이어 줘서 마우스를 옮기는 동안 닫히지 않음 */}
      <div id={panelId} className={`hover-menu-panel ${align === "end" ? "hover-menu-panel-end" : ""}`}>
        <div className="hover-menu-card">{children(() => setOpen(false))}</div>
      </div>
    </div>
  );
}
