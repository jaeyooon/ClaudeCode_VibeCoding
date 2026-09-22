import Link from "next/link";

type ControllersProps = {
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
};

export default function Controllers({
  isRunning,
  onStart,
  onStop,
  onReset,
}: ControllersProps) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={onStart}
        disabled={isRunning}
        className="rounded-lg bg-green-600 px-5 py-2 text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
      >
        시작
      </button>
      <button
        onClick={onStop}
        disabled={!isRunning}
        className="rounded-lg bg-amber-500 px-5 py-2 text-white transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
      >
        정지
      </button>
      <button
        onClick={onReset}
        className="rounded-lg bg-red-600 px-5 py-2 text-white transition-transform duration-150 hover:scale-105 active:scale-95"
      >
        초기화
      </button>
      <Link
        href="/setting"
        className="rounded-lg bg-blue-600 px-5 py-2 text-white transition-transform duration-150 hover:scale-105 active:scale-95"
      >
        설정
      </Link>
    </div>
  );
}
