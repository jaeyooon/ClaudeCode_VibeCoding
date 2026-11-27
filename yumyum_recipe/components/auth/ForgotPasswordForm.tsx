"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { forgotPasswordErrorMessage } from "@/lib/auth-errors";
import AuthForm from "./AuthForm";
import FormField from "@/components/ui/FormField";
import Toast, { type ToastMessage } from "@/components/ui/Toast";

/**
 * 비밀번호 찾기: 이메일을 입력하면 비밀번호 재설정 링크를 보냄.
 * 재설정 링크가 만료돼 /auth/callback에서 돌아온 경우(?expired=1) 안내 토스트를 띄움.
 * useSearchParams를 쓰므로 Suspense 안에서 사용할 것.
 */
export default function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  // 만료된 링크로 돌아왔으면 처음부터 안내 토스트를 띄움.
  // (렌더 중이라 Date.now() 대신 고정 id 사용: 프리렌더 중 바뀌는 값을 읽지 않도록)
  const [toast, setToast] = useState<ToastMessage | null>(() =>
    searchParams.get("expired") === "1"
      ? { id: 0, text: "재설정 링크가 만료되었거나 잘못되었습니다. 다시 요청해 주세요." }
      : null,
  );
  const [pending, startTransition] = useTransition();

  const filled = email.trim() !== "";

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!filled || pending) return;

    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      try {
        // 응답은 Supabase Auth가 보낸 상태 코드·본문 그대로 (입력 검사 실패만 400 { error })
        const res = await fetch("/api/auth/forgot-password", { method: "POST", body: formData });
        if (res.ok) {
          setSentTo(email.trim());
          return;
        }
        const body = await res.json().catch(() => null);
        setToast({ id: Date.now(), text: forgotPasswordErrorMessage(res.status, body) });
      } catch {
        setToast({ id: Date.now(), text: "서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요." });
      }
    });
  }

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <AuthForm
        submitLabel={pending ? "보내는 중…" : sentTo ? "재설정 링크 다시 보내기" : "재설정 링크 보내기"}
        onSubmit={handleSubmit}
        submitDisabled={!filled || pending}
        footerText="비밀번호가 기억나셨나요?"
        footerLinkLabel="로그인"
        footerHref="/login"
      >
        <p className="text-center text-[14px] leading-[1.6] text-[var(--text-sub)]">
          가입한 이메일을 입력하면
          <br />
          비밀번호를 다시 설정할 수 있는 링크를 보내 드려요.
        </p>
        <FormField label="이메일" htmlFor="email">
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@email.com"
            className="field"
          />
        </FormField>
        {sentTo && (
          <p
            role="status"
            className="rounded-[var(--radius-field)] bg-[var(--hover-bg)] px-4 py-3 text-[13px] leading-[1.6] text-[var(--accent-text)]"
          >
            <strong className="font-bold break-all">{sentTo}</strong>(으)로 가입된 계정이 있으면 재설정 링크를 보냈어요.
            메일함을 확인하고, <strong className="font-bold">이 브라우저에서</strong> 링크를 열어 주세요.
          </p>
        )}
      </AuthForm>
    </>
  );
}
