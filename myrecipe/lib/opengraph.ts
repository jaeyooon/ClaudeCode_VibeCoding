import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

/**
 * 링크의 오픈 그래프(og:*) 정보를 추출 (서버 전용).
 * API(/api/og)와 레시피 저장 서버 액션이 함께 사용.
 */
export type OpenGraph = {
  /** og:url (없으면 최종 주소) */
  url: string;
  title: string | null;
  description: string | null;
  /** og:image (절대 주소로 변환) */
  image: string | null;
  siteName: string | null;
};

export class OpenGraphError extends Error {
  constructor(
    message: string,
    /** API 응답 코드: 400 잘못된 주소, 422 가져오기 실패 */
    readonly status: 400 | 422,
  ) {
    super(message);
  }
}

const TIMEOUT_MS = 5000;
const MAX_BYTES = 1024 * 1024; // HTML 앞부분 1MB만 읽음 (og 태그는 <head>에 있음)
const MAX_REDIRECTS = 5;

// 서버가 내부망을 대신 조회하는 공격(SSRF)을 막기 위해 사설·예약 주소 차단
const blocked = new BlockList();
for (const [net, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3],
] as const) blocked.addSubnet(net, prefix, "ipv4");
// IPv4-mapped 주소(::ffff:127.0.0.1 등)는 BlockList가 위 IPv4 규칙으로 함께 검사함.
// 주의: "::ffff:0:0/96"을 넣으면 BlockList가 모든 IPv4를 이 규칙에 대입해 공개 주소까지 막힘.
for (const [net, prefix] of [
  ["::", 128], ["::1", 128], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8],
] as const) blocked.addSubnet(net, prefix, "ipv6");

/** http(s) 주소인지 확인하고 URL로 변환. 아니면 OpenGraphError(400) */
export function parseHttpUrl(input: string): URL {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new OpenGraphError("올바른 링크 주소가 아닙니다.", 400);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new OpenGraphError("http 또는 https 링크만 사용할 수 있습니다.", 400);
  }
  if (url.username || url.password) throw new OpenGraphError("올바른 링크 주소가 아닙니다.", 400);
  return url;
}

async function assertPublicHost(url: URL) {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host)
    ? [{ address: host, family: isIP(host) }]
    : await lookup(host, { all: true }).catch(() => {
        throw new OpenGraphError("링크의 사이트를 찾을 수 없습니다.", 422);
      });
  for (const { address, family } of addresses) {
    if (blocked.check(address, family === 6 ? "ipv6" : "ipv4")) {
      throw new OpenGraphError("이 주소의 정보는 가져올 수 없습니다.", 400);
    }
  }
}

/** 리다이렉트를 한 단계씩 따라가며 매번 주소를 검사 */
async function fetchHtml(start: URL): Promise<{ html: string; finalUrl: URL }> {
  let url = start;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicHost(url);
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; MyRecipeBot/1.0)",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "ko,en;q=0.8",
      },
    }).catch(() => {
      throw new OpenGraphError("링크에 접속하지 못했습니다.", 422);
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) break;
      url = parseHttpUrl(new URL(location, url).toString());
      continue;
    }
    if (!res.ok) throw new OpenGraphError(`링크가 응답하지 않습니다. (${res.status})`, 422);
    if (!res.headers.get("content-type")?.includes("html")) {
      throw new OpenGraphError("웹 페이지 링크가 아닙니다.", 422);
    }
    return { html: await readLimited(res), finalUrl: url };
  }
  throw new OpenGraphError("리다이렉트가 너무 많습니다.", 422);
}

async function readLimited(res: Response): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.byteLength;
  }
  await reader.cancel().catch(() => {});
  return new TextDecoder().decode(Buffer.concat(chunks).subarray(0, MAX_BYTES));
}

function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

/** <meta property|name="..." content="..."> 를 모아 맵으로 (속성 순서·따옴표 종류 무관) */
function parseMetaTags(html: string): Map<string, string> {
  const meta = new Map<string, string>();
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = new Map<string, string>();
    for (const m of tag.matchAll(/([a-z:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
      attrs.set(m[1].toLowerCase(), m[2] ?? m[3]);
    }
    const key = (attrs.get("property") ?? attrs.get("name"))?.toLowerCase();
    const content = attrs.get("content");
    if (key && content && !meta.has(key)) meta.set(key, decodeEntities(content).trim());
  }
  return meta;
}

function toAbsoluteHttpUrl(value: string | undefined, base: URL): string | null {
  if (!value) return null;
  try {
    const url = new URL(value, base);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function fetchOpenGraph(input: string): Promise<OpenGraph> {
  const { html, finalUrl } = await fetchHtml(parseHttpUrl(input));
  const meta = parseMetaTags(html);
  const titleTag = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1];

  return {
    url: toAbsoluteHttpUrl(meta.get("og:url"), finalUrl) ?? finalUrl.toString(),
    title: meta.get("og:title") ?? (titleTag ? decodeEntities(titleTag).trim() || null : null),
    description: meta.get("og:description") ?? meta.get("description") ?? null,
    image: toAbsoluteHttpUrl(meta.get("og:image") ?? meta.get("og:image:url") ?? meta.get("twitter:image"), finalUrl),
    siteName: meta.get("og:site_name") ?? null,
  };
}
