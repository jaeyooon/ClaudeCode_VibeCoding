"use client";

import { useState } from "react";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";

type KakaoLoginButtonProps = {
  /** 카카오 로그인 화면으로 이동하지 못했을 때 (Supabase 연결 실패 등) */
  onError: (message: string) => void;
};

/**
 * 카카오 로그인 버튼 (public/kakao_login_large_wide.png: 카카오 공식 버튼 이미지)
 * 누르면 Supabase를 거쳐 카카오 로그인 화면으로 이동하고,
 * 로그인이 끝나면 /auth/callback 으로 돌아와 세션을 만듦.
 */
export default function KakaoLoginButton({ onError }: KakaoLoginButtonProps) {
  const [pending, setPending] = useState(false);

  async function handleClick() {
    if (pending) return;
    setPending(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "kakao",
      options: {
        // flow=oauth: 콜백에서 실패했을 때 로그인 페이지로 돌려보내기 위한 표시
        redirectTo: `${window.location.origin}/auth/callback?flow=oauth&next=/`,
      },
    });

    // 성공하면 카카오 페이지로 이동하므로, 여기까지 오면 실패한 것
    if (error) {
      setPending(false);
      onError("카카오 로그인을 시작하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      aria-label="카카오 로그인"
      className="block w-full overflow-hidden rounded-[12px] transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
    >
      <Image
        src="/kakao_login_large_wide.png"
        alt=""
        width={600}
        height={90}
        priority
        className="h-auto w-full"
      />
    </button>
  );
}
