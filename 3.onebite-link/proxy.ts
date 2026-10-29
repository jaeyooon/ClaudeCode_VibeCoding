import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

// 로그인한 사용자만 접근할 수 있는 페이지(인덱스, 폴더별, 새 링크, 비밀번호 재설정)
// 그 외 페이지(로그인, 회원가입, 비밀번호 찾기, 개인정보 처리방침)는 누구나 접근할 수 있다
export async function proxy(request: NextRequest) {
  const { response, isLoggedIn } = await updateSession(request);
  if (isLoggedIn) return response;

  // 비밀번호 재설정 페이지는 리셋 링크로 만들어진 세션이 필요하므로,
  // 세션이 없으면 링크를 다시 요청할 수 있는 비밀번호 찾기 페이지로 보낸다
  const destination =
    request.nextUrl.pathname === "/reset-password"
      ? "/forgot-password?error=invalid_link"
      : "/login";
  const redirectResponse = NextResponse.redirect(
    new URL(destination, request.url),
  );
  // 세션 갱신 과정에서 바뀐 쿠키(만료된 세션 정리 등)를 리다이렉트 응답에도 반영한다
  response.cookies
    .getAll()
    .forEach((cookie) => redirectResponse.cookies.set(cookie));
  return redirectResponse;
}

export const config = {
  matcher: ["/", "/folder/:path*", "/new", "/reset-password"],
};
