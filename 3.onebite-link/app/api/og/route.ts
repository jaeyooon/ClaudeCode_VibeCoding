import type { NextRequest } from "next/server";

export type OpenGraphData = {
  url: string;
  title: string;
  description: string;
  thumbnail: string | null;
};

const FETCH_TIMEOUT_MS = 8000;

// GET /api/og?url=https://example.com
// 대상 페이지의 HTML을 가져와 오픈 그래프(og:*) 정보를 추출한다.
export async function GET(request: NextRequest) {
  const target = parseTargetUrl(request.nextUrl.searchParams.get("url"));
  if (!target) {
    return Response.json(
      { error: "올바른 링크 주소를 입력해주세요." },
      { status: 400 },
    );
  }

  let html: string;
  let finalUrl: URL;
  try {
    const res = await fetch(target, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; OnebiteLinkBot/1.0)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (!res.ok) {
      return Response.json(
        { error: `링크를 불러오지 못했습니다. (HTTP ${res.status})` },
        { status: 502 },
      );
    }
    finalUrl = new URL(res.url || target);
    html = await decodeHtml(res);
  } catch {
    return Response.json(
      { error: "링크에 접속할 수 없습니다. 주소를 확인해주세요." },
      { status: 502 },
    );
  }

  const meta = extractMetaTags(html);
  const pageTitle = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];

  const data: OpenGraphData = {
    url: resolveUrl(meta["og:url"], finalUrl) ?? finalUrl.href,
    title: clean(meta["og:title"] ?? meta["twitter:title"] ?? pageTitle) ||
      finalUrl.hostname,
    description: clean(
      meta["og:description"] ??
        meta["twitter:description"] ??
        meta["description"],
    ),
    thumbnail: resolveUrl(
      meta["og:image"] ?? meta["og:image:url"] ?? meta["twitter:image"],
      finalUrl,
    ),
  };

  return Response.json(data);
}

/** http(s) 주소만 허용하고, 내부망 주소는 막는다. 프로토콜이 없으면 https를 붙인다. */
function parseTargetUrl(raw: string | null): URL | null {
  if (!raw?.trim()) return null;
  const value = raw.trim();
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (isPrivateHost(url.hostname)) return null;
    return url;
  } catch {
    return null;
  }
}

function isPrivateHost(hostname: string) {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host === "::1" ||
    host === "0.0.0.0" ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    /^f[cd][0-9a-f]{2}:/.test(host)
  );
}

/** 응답 헤더나 <meta charset>을 보고 인코딩을 맞춰 디코딩한다. (EUC-KR 사이트 대응) */
async function decodeHtml(res: Response) {
  const buffer = await res.arrayBuffer();
  const headerCharset = res.headers
    .get("content-type")
    ?.match(/charset=["']?([\w-]+)/i)?.[1];
  const head = new TextDecoder("utf-8").decode(buffer.slice(0, 2048));
  const metaCharset = head.match(/<meta[^>]+charset=["']?([\w-]+)/i)?.[1];

  try {
    return new TextDecoder(headerCharset ?? metaCharset ?? "utf-8").decode(
      buffer,
    );
  } catch {
    return new TextDecoder("utf-8").decode(buffer);
  }
}

/** <meta property|name="..." content="..."> 를 { key: content } 로 모은다. 먼저 나온 값을 우선한다. (엔티티 디코딩은 사용하는 쪽에서) */
function extractMetaTags(html: string) {
  const result: Record<string, string> = {};
  for (const [tag] of html.matchAll(/<meta\s[^>]*>/gi)) {
    const attrs: Record<string, string> = {};
    for (const [, name, , v1, v2, v3] of tag.matchAll(
      /([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g,
    )) {
      attrs[name.toLowerCase()] = v1 ?? v2 ?? v3 ?? "";
    }
    const key = (attrs.property ?? attrs.name)?.toLowerCase();
    if (key && attrs.content !== undefined && !(key in result)) {
      result[key] = attrs.content;
    }
  }
  return result;
}

function decodeEntities(text: string) {
  const named: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
  };
  return text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (match, entity: string) => {
    if (entity[0] === "#") {
      const code =
        entity[1].toLowerCase() === "x"
          ? parseInt(entity.slice(2), 16)
          : parseInt(entity.slice(1), 10);
      return Number.isNaN(code) ? match : String.fromCodePoint(code);
    }
    return named[entity.toLowerCase()] ?? match;
  });
}

function clean(text: string | undefined) {
  return text ? decodeEntities(text).replace(/\s+/g, " ").trim() : "";
}

function resolveUrl(value: string | undefined, base: URL) {
  if (!value?.trim()) return null;
  try {
    const url = new URL(decodeEntities(value.trim()), base);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}
