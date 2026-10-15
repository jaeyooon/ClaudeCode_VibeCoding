"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Toast from "@/components/Toast";
import { createClient } from "@/utils/supabase/client";

const supabase = createClient();

// Supabase Auth 에러 코드를 한국어 메시지로 변환한다
const UPDATE_ERROR_MESSAGES: Record<string, string> = {
  same_password: "기존 비밀번호와 다른 비밀번호를 입력해주세요.",
  weak_password: "비밀번호는 6자 이상이어야 합니다.",
  session_not_found:
    "비밀번호 리셋 링크가 만료되었습니다. 다시 요청해주세요.",
  over_request_rate_limit: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요.",
};

const DEFAULT_ERROR_MESSAGE =
  "비밀번호 변경에 실패했습니다. 잠시 후 다시 시도해주세요.";

export default function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  // 같은 메시지가 연달아 나와도 토스트가 다시 뜨도록 id를 함께 둔다
  const [toast, setToast] = useState<{ id: number; message: string } | null>(
    null,
  );
  const [isPending, setIsPending] = useState(false);
  // 상태 반영 전에 연속으로 들어오는 제출까지 막기 위한 즉시 잠금
  const submittingRef = useRef(false);

  const isFilled = Boolean(password && passwordConfirm);

  const showToast = (message: string) =>
    setToast((prev) => ({ id: (prev?.id ?? 0) + 1, message }));
  const closeToast = useCallback(() => setToast(null), []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isFilled || submittingRef.current) return;

    if (password !== passwordConfirm) {
      return showToast("비밀번호가 일치하지 않습니다.");
    }

    submittingRef.current = true;
    setIsPending(true);

    const fail = (message: string) => {
      showToast(message);
      submittingRef.current = false;
      setIsPending(false);
    };

    try {
      // 리셋 링크로 생성된 세션의 사용자 비밀번호를 변경한다
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        return fail(
          (error.code && UPDATE_ERROR_MESSAGES[error.code]) ??
            DEFAULT_ERROR_MESSAGE,
        );
      }

      // 성공 시에는 페이지를 떠날 때까지 버튼을 잠근 채로 둔다
      router.push("/");
    } catch {
      fail(DEFAULT_ERROR_MESSAGE);
    }
  };

  return (
    <>
      {toast && (
        <Toast key={toast.id} message={toast.message} onClose={closeToast} />
      )}

      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-sm flex-col gap-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8"
      >
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-2xl font-bold text-[var(--text)]">
            비밀번호 재설정
          </h1>
          <p className="text-sm text-[var(--text-sub)]">
            새로 사용할 비밀번호를 입력해주세요.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="password"
            className="text-sm font-medium text-[var(--text)]"
          >
            새 비밀번호
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="새 비밀번호를 입력하세요"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-base text-[var(--text)] outline-none placeholder:text-[var(--placeholder)]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="passwordConfirm"
            className="text-sm font-medium text-[var(--text)]"
          >
            새 비밀번호 확인
          </label>
          <input
            id="passwordConfirm"
            name="passwordConfirm"
            type="password"
            autoComplete="new-password"
            placeholder="새 비밀번호를 한 번 더 입력하세요"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-base text-[var(--text)] outline-none placeholder:text-[var(--placeholder)]"
          />
        </div>

        <button
          type="submit"
          disabled={!isFilled || isPending}
          className="btn-primary mt-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          비밀번호 변경
        </button>
      </form>
    </>
  );
}
