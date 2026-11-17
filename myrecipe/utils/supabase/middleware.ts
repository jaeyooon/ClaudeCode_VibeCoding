import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * 로그인한 사용자만 볼 수 있는 페이지: 인덱스, 카테고리별, 새 레시피, 레시피 확인.
 * 로그인·회원가입 페이지, API, 정적 파일은 누구나 접근 가능.
 */
function isProtectedPath(pathname: string): boolean {
  // public 폴더의 파일(/recipes/default.svg 등)은 제외
  if (/\.[a-z0-9]+$/i.test(pathname)) return false;
  return (
    pathname === "/" ||
    pathname === "/new" ||
    pathname.startsWith("/category/") ||
    pathname.startsWith("/recipes/")
  );
}

/**
 * 요청마다 Supabase 세션을 확인하고, 만료된 토큰은 갱신해 쿠키에 다시 저장함 (루트 proxy.ts에서 호출).
 * 서버 컴포넌트는 쿠키를 저장할 수 없으므로 갱신은 여기서 해야 함.
 * 로그인하지 않은 사용자가 보호된 페이지에 접근하면 로그인 페이지로 보냄.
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
  // getClaims: 토큰 서명을 검증하고, 만료됐으면 갱신함
  const { data } = await supabase.auth.getClaims();
  const loggedIn = Boolean(data?.claims?.sub);

  if (!loggedIn && isProtectedPath(request.nextUrl.pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    const redirect = NextResponse.redirect(loginUrl);
    // 세션 정리 등으로 바뀐 쿠키가 있으면 리다이렉트 응답에도 그대로 실어 보냄
    supabaseResponse.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  }

  return supabaseResponse;
}
