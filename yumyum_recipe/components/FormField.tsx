import type { ReactNode } from "react";

type FormFieldProps = {
  label: string;
  htmlFor: string;
  /** 오류 문구. id는 `${htmlFor}-error` (입력칸의 aria-describedby에 연결) */
  error?: string;
  children: ReactNode;
};

export default function FormField({ label, htmlFor, error, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-[15px] font-bold">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${htmlFor}-error`} className="text-[13px] leading-[1.4] text-[var(--error)]">
          {error}
        </p>
      )}
    </div>
  );
}

/** 입력칸에 붙일 오류 관련 접근성 속성 */
export function errorProps(id: string, error?: string) {
  return error ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {};
}
