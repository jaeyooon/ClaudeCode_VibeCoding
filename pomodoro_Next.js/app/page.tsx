"use client";

import { useEffect, useRef, useState } from "react";
import Timer from "@/components/Timer";
import Controllers from "@/components/Controllers";

const STORAGE_KEY = "pomodoro-minutes";
const DEFAULT_MINUTES = 25;

export default function Home() {
  const [totalSeconds, setTotalSeconds] = useState(DEFAULT_MINUTES * 60);
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_MINUTES * 60);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const minutes = stored ? Number(stored) : DEFAULT_MINUTES;
    const seconds = minutes * 60;
    setTotalSeconds(seconds);
    setSecondsLeft(seconds);
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  function handleStart() {
    if (secondsLeft <= 0) return;
    setIsRunning(true);
  }

  function handleStop() {
    setIsRunning(false);
  }

  function handleReset() {
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
  }

  return (
    <div className="flex flex-col flex-1 items-center justify-center gap-10 bg-[#001d3d]">
      <h1 className="text-4xl font-bold text-[#fefae0]">pomodoro</h1>
      <Timer secondsLeft={secondsLeft} />
      <Controllers
        isRunning={isRunning}
        onStart={handleStart}
        onStop={handleStop}
        onReset={handleReset}
      />
    </div>
  );
}
