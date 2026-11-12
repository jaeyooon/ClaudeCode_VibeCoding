import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * 요청마다 Supabase 세션을 확인하고, 만료된 토큰은 갱신해 쿠키에 다시 저장함 (루트 proxy.ts에서 호출).
 * 서버 컴포넌트는 쿠키를 저장할 수 없으므로 갱신은 여기서 해야 함.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl!, supabaseKey!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        // 갱신된 토큰을 이번 요청(서버 컴포넌트가 읽음)과 응답(브라우저에 저장) 모두에 반영
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));
      },
    },
  });

  // createServerClient와 이 호출 사이에 다른 코드를 넣지 말 것 (세션이 무작위로 끊길 수 있음)
  await supabase.auth.getClaims();

  return supabaseResponse;
}
