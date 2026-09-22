import { folders } from "@/app/lib/mock-data";

export default function NewLinkForm() {
  return (
    <section className="flex flex-1 justify-center px-8 py-10">
      <form className="flex w-full max-w-lg flex-col gap-5 rounded-xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          새 링크 추가
        </h1>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="url"
            className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            링크
          </label>
          <input
            id="url"
            name="url"
            type="url"
            placeholder="https://example.com"
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-50"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="folder"
            className="text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            폴더
          </label>
          <select
            id="folder"
            name="folder"
            defaultValue=""
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-50"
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

        <button
          type="submit"
          className="mt-2 rounded-lg bg-[#4361ee] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:opacity-90"
        >
          저장
        </button>
      </form>
    </section>
  );
}
