type TimerProps = {
  secondsLeft: number;
};

export default function Timer({ secondsLeft }: TimerProps) {
  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (secondsLeft % 60).toString().padStart(2, "0");

  return (
    <div className="text-[10rem] font-mono font-semibold tabular-nums text-[#fefae0]">
      {minutes}:{seconds}
    </div>
  );
}
