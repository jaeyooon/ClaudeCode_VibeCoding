/**
 * supabase-js는 Auth 오류를 객체로 바꾸며 원래 응답 본문을 버림.
 * 브라우저에 Supabase 응답(상태 코드·본문)을 그대로 보여 주려고, fetch를 감싸 특정 경로의 응답 원본을 보관함.
 * 요청마다 새로 만들어 쓸 것 (보관한 응답이 요청끼리 섞이지 않도록).
 */
export function captureSupabaseResponse(pathSuffix: string) {
  let captured: { status: number; body: string } | null = null;

  const captureFetch: typeof fetch = async (input, init) => {
    const res = await fetch(input, init);
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (new URL(url).pathname.endsWith(pathSuffix)) {
      captured = { status: res.status, body: await res.clone().text() };
    }
    return res;
  };

  return {
    fetch: captureFetch,
    /** 보관한 응답 원본 (Supabase에 연결하지 못했으면 null) */
    get: () => captured,
  };
}

/** 보관한 응답 원본을 그대로 브라우저로 보내는 Response */
export function passThrough(captured: { status: number; body: string }, status = captured.status) {
  return new Response(captured.body, { status, headers: { "Content-Type": "application/json" } });
}
