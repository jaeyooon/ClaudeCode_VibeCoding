const ID_PATTERN = /^[\w-]{11}$/;

/** 영상 ID로 썸네일 주소를 만듦 (480x360, 위아래 검은 여백 포함 → 16:9로 잘라서 사용) */
export function getYoutubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

/** 유튜브 주소에서 영상 ID를 꺼냄. 유튜브 주소가 아니면 null */
export function getYoutubeVideoId(input: string): string | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
  let id: string | null = null;

  if (host === "youtu.be") {
    id = url.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") {
      id = url.searchParams.get("v");
    } else {
      // /shorts/ID, /embed/ID, /live/ID
      const match = url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/);
      id = match?.[1] ?? null;
    }
  }

  return id && ID_PATTERN.test(id) ? id : null;
}
