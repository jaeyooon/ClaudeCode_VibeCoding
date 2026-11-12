import type { NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

/** 요청마다 Supabase 로그인 세션을 갱신 (Next.js 16에서 middleware.ts → proxy.ts) */
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    // 정적 파일·이미지 최적화·파비콘·이미지 파일은 제외
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
