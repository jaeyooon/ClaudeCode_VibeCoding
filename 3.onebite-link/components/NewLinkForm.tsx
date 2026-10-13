"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { OpenGraphData } from "@/app/api/og/route";
import { useFolders } from "@/contexts/FolderContext";
import { useLinks } from "@/contexts/LinkContext";

export default function NewLinkForm() {
  const router = useRouter();
  const { folders } = useFolders();
  const { addLink } = useLinks();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  // 상태 반영 전에 연속으로 들어오는 제출까지 막기 위한 즉시 잠금
  const submittingRef = useRef(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    const formData = new FormData(event.currentTarget);
    const url = String(formData.get("url") ?? "").trim();
    const folderId = String(formData.get("folder") ?? "");

    if (!url) return setError("링크 주소를 입력해주세요.");
    if (!folderId) return setError("폴더를 선택해주세요.");

    setError(null);
    submittingRef.current = true;
    setIsPending(true);

    const fail = (message: string) => {
      setError(message);
      submittingRef.current = false;
      setIsPending(false);
    };

    try {
      // 오픈 그래프 API로 제목, 설명, 썸네일, 링크 주소를 수집
      const res = await fetch(`/api/og?url=${encodeURIComponent(url)}`);
      const data = await res.json();
      if (!res.ok) return fail(data.error ?? "링크 정보를 가져오지 못했습니다.");

      const og = data as OpenGraphData;
      const saveError = await addLink({
        folderId,
        url: og.url,
        title: og.title,
        description: og.description,
        thumbnail: og.thumbnail ?? undefined,
      });
      if (saveError) return fail(saveError);

      // 성공 시에는 페이지를 떠날 때까지 버튼을 잠근 채로 둔다
      router.push("/");
    } catch {
      fail("링크 정보를 가져오지 못했습니다. 잠시 후 다시 시도해주세요.");
    }
  };

  return (
    <section className="flex flex-1 justify-center px-8 py-10">
      <form
        onSubmit={handleSubmit}
        className="flex h-fit w-full max-w-lg flex-col gap-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-8"
      >
        <h1 className="text-lg font-semibold text-[var(--text)]">
          새 링크 추가
        </h1>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="url"
            className="text-sm font-medium text-[var(--text)]"
          >
            링크
          </label>
          <input
            id="url"
            name="url"
            type="text"
            inputMode="url"
            autoComplete="url"
            placeholder="https://example.com"
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] outline-none placeholder:text-[var(--placeholder)]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="folder"
            className="text-sm font-medium text-[var(--text)]"
          >
            폴더
          </label>
          <select
            id="folder"
            name="folder"
            defaultValue=""
            className="input-field rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--text)] outline-none"
          >
            <option value="" disabled>
              폴더를 선택하세요
            </option>
            {folders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.name}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <p role="alert" className="text-sm text-[var(--error)]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="btn-primary mt-2 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPending ? "링크 정보를 가져오는 중..." : "저장"}
        </button>
      </form>
    </section>
  );
}
