"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Toast, { type ToastMessage } from "@/components/ui/Toast";

/**
 * 카카오 로그인 실패·취소 후 /auth/callback 에서 /login?error=oauth 로 돌아왔을 때 오류 알림.
 * 주소(?error)는 브라우저에서만 읽음: 로그인 페이지를 미리 만들어 둔(프리렌더) 정적 페이지로 유지하기 위해
 * 페이지에서는 <Suspense>로 감싸서 사용.
 */
export default function OAuthErrorToast() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const failed = searchParams.get("error") === "oauth";

  const [toast, setToast] = useState<ToastMessage | null>(() =>
    failed ? { id: Date.now(), text: "카카오 로그인에 실패했습니다. 다시 시도해 주세요." } : null,
  );

  // 새로고침해도 오류가 다시 뜨지 않게 주소의 ?error 를 지움
  useEffect(() => {
    if (failed) router.replace("/login");
  }, [failed, router]);

  return <Toast toast={toast} onClose={() => setToast(null)} />;
}
