import { createClient } from "@supabase/supabase-js";

/**
 * 서버 전용 저장소(lib/categories.ts, lib/recipe-store.ts)가 함께 쓰는 Supabase 클라이언트.
 * 로그인이 없어 쿠키가 필요 없고, "use cache" 함수 안에서는 cookies()를 쓸 수 없어
 * utils/supabase/server.ts 대신 사용.
 */
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { persistSession: false } },
);
