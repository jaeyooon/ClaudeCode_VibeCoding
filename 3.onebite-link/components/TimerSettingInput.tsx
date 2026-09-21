"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const STORAGE_KEY = "pomodoro-minutes";
const MIN_MINUTES = 1;
const MAX_MINUTES = 60;

export default function TimerSettingInput() {
  const router = useRouter();
  const [minutes, setMinutes] = useState("");

  const parsedMinutes = Number(minutes);
  const isValid =
    minutes !== "" &&
    Number.isInteger(parsedMinutes) &&
    parsedMinutes >= MIN_MINUTES &&
    parsedMinutes <= MAX_MINUTES;

  function handleSubmit() {
    if (!isValid) return;

    localStorage.setItem(STORAGE_KEY, String(parsedMinutes));
    router.push("/");
  }

  function adjustMinutes(delta: number) {
    setMinutes((prev) => {
      const current = prev === "" ? 0 : Number(prev);
      const next = Math.min(
        MAX_MINUTES,
        Math.max(MIN_MINUTES, current + delta)
      );
      return String(next);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={MIN_MINUTES}
          max={MAX_MINUTES}
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          placeholder="1 ~ 60"
          className="rounded border border-black/[.08] px-3 py-2 dark:border-white/[.145]"
        />
        <div className="flex flex-col">
          <button
            type="button"
            onClick={() => adjustMinutes(1)}
            aria-label="시간 증가"
            className="rounded-t border border-b-0 border-black/[.08] px-2 leading-none py-1 dark:border-white/[.145]"
          >
            ▲
          </button>
          <button
            type="button"
            onClick={() => adjustMinutes(-1)}
            aria-label="시간 감소"
            className="rounded-b border border-black/[.08] px-2 leading-none py-1 dark:border-white/[.145]"
          >
            ▼
          </button>
        </div>
      </div>
      <button
        onClick={handleSubmit}
        disabled={!isValid}
        className="rounded-lg bg-foreground px-5 py-2 text-background disabled:opacity-40"
      >
        설정 완료
      </button>
    </div>
  );
}
