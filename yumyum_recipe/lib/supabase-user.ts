import { cache } from "react";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { getCurrentUserId } from "./auth";

/**
 * 로그인 세션(쿠키)을 함께 보내는 Supabase 클라이언트 + 로그인한 유저 id.
 * 카테고리·레시피 저장소(lib/categories.ts, lib/recipe-store.ts)의 모든 조회·저장·수정·삭제에 사용.
 *
 * categories·recipes 테이블은 RLS로 "로그인한 유저가 자기 user_id의 행만" 다룰 수 있으므로
 * 세션 없이 보내면 아무것도 읽거나 바꿀 수 없음. 새로 저장할 때는 DB가 user_id 기본값(auth.uid())을 채움.
 *
 * 로그인하지 않았으면 로그인 페이지로 보냄. 쿠키를 읽으므로 화면에서는 Suspense 안에서만 부를 것.
 * 한 요청 안에서 여러 번 불러도 클라이언트는 하나만 만듦 (React cache).
 */
export const getUserDb = cache(async () => {
  // 먼저 로그인을 확인 (토큰 검증 + 프리렌더 제외 io()가 이 안에 있음)
  const userId = await getCurrentUserId();
  const db = createClient(await cookies());
  return { db, userId };
});
