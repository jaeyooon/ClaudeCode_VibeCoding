import { getYoutubeVideoId } from "@/lib/youtube";
import YoutubeLink from "./YoutubeLink";

export default function VideoPreview({ url }: { url: string }) {
  if (!url.trim()) return null;

  const videoId = getYoutubeVideoId(url);

  if (!videoId) {
    return (
      <p className="rounded-[var(--radius-field)] border border-dashed border-[var(--border)] bg-[var(--bg)] px-3.5 py-6 text-center text-[13px] text-[var(--text-sub)]">
        미리보기는 유튜브 링크만 지원합니다.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      <div className="relative aspect-video w-full overflow-hidden rounded-[var(--radius-field)] bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          title="참고 동영상 미리보기"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      </div>
      <YoutubeLink href={`https://www.youtube.com/watch?v=${videoId}`} />
    </div>
  );
}
