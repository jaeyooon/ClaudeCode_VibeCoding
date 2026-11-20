import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

/**
 * 로그인 세션(쿠키)을 함께 보내는 Supabase 클라이언트. 서버 액션에서 데이터를 새로 저장할 때 사용.
 * DB가 이 세션으로 요청한 유저를 알아보고, categories·recipes의 user_id 기본값(auth.uid())을 자동으로 채움.
 * (lib/supabase.ts 클라이언트는 세션을 보내지 않아 auth.uid()가 비어 저장이 거부됨)
 */
export async function createUserClient() {
  return createClient(await cookies());
}
