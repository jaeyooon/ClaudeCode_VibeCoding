import { cache } from "react";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

/**
 * 로그인한 유저의 id (Supabase auth.users.id). 로그인하지 않았으면 로그인 페이지로 보냄.
 * 카테고리·레시피를 불러올 때 "내 데이터"만 고르는 데 사용 (lib/categories.ts, lib/recipe-store.ts).
 *
 * 쿠키를 읽으므로 화면에서는 Suspense 안에서만 부를 것 (Cache Components).
 * 한 요청 안에서 여러 번 불러도 토큰 검사는 한 번만 함 (React cache).
 */
export const getCurrentUserId = cache(async (): Promise<string> => {
  const cookieStore = await cookies();
  // getClaims가 내부에서 Date.now()를 부르므로 프리렌더에서 제외 (UserGreeting.tsx 주석 참고)
  await io();

  const supabase = createClient(cookieStore);
  // getClaims: 쿠키의 토큰 서명을 검증한 뒤 내용을 돌려줌 (쿠키 값을 그대로 믿지 않음)
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (typeof userId !== "string" || !userId) redirect("/login");
  return userId;
});
