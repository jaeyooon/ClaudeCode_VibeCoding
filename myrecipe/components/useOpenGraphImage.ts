"use client";

import { useEffect, useState } from "react";

/**
 * 입력한 링크의 오픈 그래프 이미지를 /api/og로 미리 불러옴 (입력이 멈추고 0.5초 뒤 요청).
 * 등록 폼의 "대표 이미지" 미리보기용. 실패하면 null.
 */
export function useOpenGraphImage(url: string): { image: string | null; loading: boolean } {
  const [result, setResult] = useState<{ url: string; image: string | null } | null>(null);
  const target = /^https?:\/\/\S+\.\S+/.test(url.trim()) ? url.trim() : null;

  useEffect(() => {
    if (!target) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/og?url=${encodeURIComponent(target)}`, { signal: controller.signal });
        const data = res.ok ? ((await res.json()) as { image: string | null }) : null;
        setResult({ url: target, image: data?.image ?? null });
      } catch {
        if (!controller.signal.aborted) setResult({ url: target, image: null });
      }
    }, 500);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [target]);

  if (!target) return { image: null, loading: false };
  // 지금 입력된 링크에 대한 결과가 아직 없으면 로딩 중
  return result?.url === target ? { image: result.image, loading: false } : { image: null, loading: true };
}
