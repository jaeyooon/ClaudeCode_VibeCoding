import { fetchOpenGraph, OpenGraphError } from "@/lib/opengraph";

/**
 * GET /api/og?url=<링크>
 * 링크의 오픈 그래프 정보(url, title, description, image, siteName)를 JSON으로 반환.
 *  - 200: { url, title, description, image, siteName }
 *  - 400: url이 없거나 잘못됨 / 내부망 주소
 *  - 422: 링크에 접속하지 못함
 */
export async function GET(request: Request) {
  const url = new URL(request.url).searchParams.get("url");
  if (!url) return Response.json({ error: "url 파라미터가 필요합니다." }, { status: 400 });

  try {
    return Response.json(await fetchOpenGraph(url), {
      headers: { "Cache-Control": "public, max-age=3600" },
    });
  } catch (error) {
    if (error instanceof OpenGraphError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
}
