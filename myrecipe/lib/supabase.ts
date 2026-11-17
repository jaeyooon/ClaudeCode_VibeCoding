import { createClient } from "@supabase/supabase-js";

/**
 * 서버 전용 저장소(lib/categories.ts, lib/recipe-store.ts)가 함께 쓰는 Supabase 클라이언트.
 * 로그인이 없어 쿠키가 필요 없고, "use cache" 함수 안에서는 cookies()를 쓸 수 없어
 * utils/supabase/server.ts 대신 사용.
 *
 * 테이블 조회·저장에만 쓰고 로그인 세션은 다루지 않으므로 인증 관련 자동 동작을 모두 끔
 * (skipAutoInitialize가 없으면 클라이언트를 만들자마자 쓰지도 않는 세션 초기화가 돎).
 */
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      skipAutoInitialize: true,
    },
  },
);
