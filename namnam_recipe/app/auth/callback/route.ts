import type { EmailOtpType } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

/**
 * GET /auth/callback
 * 메일 링크(비밀번호 재설정 등)나 소셜 로그인(카카오)을 마치면 Supabase를 거쳐 돌아오는 주소.
 * 링크에 담긴 값으로 로그인 세션을 만들고(쿠키 저장) next 경로로 이동.
 *  - ?code=...                     기본 메일 템플릿·소셜 로그인 (PKCE: 요청한 브라우저의 쿠키가 있어야 함)
 *  - ?token_hash=...&type=recovery 메일 템플릿을 token_hash 방식으로 바꾼 경우
 *  - ?flow=oauth                   소셜 로그인에서 온 요청 (KakaoLoginButton이 붙임)
 * 실패하면: 소셜 로그인은 로그인 페이지로(?error=oauth),
 * 메일 링크는 만료됐거나 잘못된 것이므로 비밀번호 찾기 페이지로 보내 다시 요청하게 함.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const isOAuth = url.searchParams.get("flow") === "oauth";
  const failUrl = isOAuth ? "/login?error=oauth" : "/forgot-password?expired=1";

  // 카카오 로그인 화면에서 사용자가 취소했거나 동의를 거부한 경우 (?error=access_denied 등)
  if (url.searchParams.get("error")) return NextResponse.redirect(new URL(failUrl, url.origin));
  // 사이트 안의 경로로만 이동 (다른 사이트로 보내는 공격 방지)
  const nextParam = url.searchParams.get("next") ?? "/";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";

  const supabase = createClient(await cookies());
  let ok = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    ok = !error;
  }

  if (!ok) return NextResponse.redirect(new URL(failUrl, url.origin));
  return NextResponse.redirect(new URL(next, url.origin));
}
