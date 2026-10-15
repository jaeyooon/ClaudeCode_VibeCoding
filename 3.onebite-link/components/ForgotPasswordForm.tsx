"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import Toast from "@/components/Toast";
import { createClient } from "@/utils/supabase/client";

const supabase = createClient();

// Supabase Auth 에러 코드를 한국어 메시지로 변환한다
const RESET_ERROR_MESSAGES: Record<string, string> = {
  email_address_invalid: "올바른 이메일 주소를 입력해주세요.",
  validation_failed: "올바른 이메일 주소를 입력해주세요.",
  over_email_send_rate_limit:
    "메일 발송 요청이 너무 많습니다. 잠시 후 다시 시도해주세요.",
  over_request_rate_limit: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요.",
};

const DEFAULT_ERROR_MESSAGE =
  "메일 발송에 실패했습니다. 잠시 후 다시 시도해주세요.";

const INVALID_LINK_MESSAGE =
  "비밀번호 리셋 링크가 만료되었거나 올바르지 않습니다. 다시 요청해주세요.";

export default function ForgotPasswordForm({
  invalidLink = false,
}: {
  /** 리셋 링크 처리에 실패해 돌아온 경우 true */
  invalidLink?: boolean;
}) {
  const [email, setEmail] = useState("");
  // 같은 메시지가 연달아 나와도 토스트가 다시 뜨도록 id를 함께 둔다
  const [toast, setToast] = useState<{ id: number; message: string } | null>(
    invalidLink ? { id: 0, message: INVALID_LINK_MESSAGE } : null,
  );
  const [isPending, setIsPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  // 상태 반영 전에 연속으로 들어오는 제출까지 막기 위한 즉시 잠금
  const submittingRef = useRef(false);

  const isFilled = Boolean(email.trim());

  const showToast = (message: string) =>
    setToast((prev) => ({ id: (prev?.id ?? 0) + 1, message }));
  const closeToast = useCallback(() => setToast(null), []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFilled || submittingRef.current) return;

    submittingRef.current = true;
    setIsPending(true);

    const targetEmail = email.trim();
    try {
      // 메일의 링크를 누르면 인증 코드를 세션으로 바꾼 뒤 비밀번호 재설정 페이지로 이동한다
      const { error } = await supabase.auth.resetPasswordForEmail(targetEmail, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (error) {
        showToast(
          (error.code && RESET_ERROR_MESSAGES[error.code]) ??
            DEFAULT_ERROR_MESSAGE,
        );
      } else {
        setSentTo(targetEmail);
      }
    } catch {
      showToast(DEFAULT_ERROR_MESSAGE);
    } finally {
      submittingRef.current = false;
      setIsPending(false);
    }
  };

  return (
    <>
      {toast && (
        <Toast key={toast.id} message={toast.message} onClose={closeToast} />
      )}

      <form
        onSubmit={handleSubmit}
        // 브라우저 기본 검증 말풍선 대신 한국어 토스트로 오류를 안내한다
        noValidate
        className="flex w-full max-w-sm flex-col gap-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8"
      >
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-2xl font-bold text-[var(--text)]">
            비밀번호 찾기
          </h1>
          <p className="text-sm text-[var(--text-sub)]">
            가입한 이메일을 입력하면 비밀번호를 재설정할 수 있는 링크를
            보내드립니다.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="email"
            className="text-sm font-medium text-[var(--text)]"
          >
            이메일
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="example@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-base text-[var(--text)] outline-none placeholder:text-[var(--placeholder)]"
          />
        </div>

        {sentTo && (
          <p role="status" className="text-sm text-[var(--success)]">
            {sentTo}(으)로 비밀번호 리셋 링크를 보냈습니다. 메일함을
            확인해주세요.
          </p>
        )}

        <button
          type="submit"
          disabled={!isFilled || isPending}
          className="btn-primary mt-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          비밀번호 리셋 링크 발송
        </button>

        <p className="text-center text-sm text-[var(--text-sub)]">
          비밀번호가 기억나셨나요?{" "}
          <Link
            href="/login"
            className="text-link font-medium text-[var(--accent)]"
          >
            로그인
          </Link>
        </p>
      </form>
    </>
  );
}
