import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

// 로그인한 사용자만 접근할 수 있는 페이지(인덱스, 폴더별, 새 링크)
export async function proxy(request: NextRequest) {
  const { response, isLoggedIn } = await updateSession(request);
  if (isLoggedIn) return response;

  const redirectResponse = NextResponse.redirect(
    new URL("/login", request.url),
  );
  // 세션 갱신 과정에서 바뀐 쿠키(만료된 세션 정리 등)를 리다이렉트 응답에도 반영한다
  response.cookies
    .getAll()
    .forEach((cookie) => redirectResponse.cookies.set(cookie));
  return redirectResponse;
}

export const config = {
  matcher: ["/", "/folder/:path*", "/new"],
};
