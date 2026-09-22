import TimerSettingInput from "@/components/TimerSettingInput";

export default function SettingsPage() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center gap-8 bg-zinc-50 dark:bg-black">
      <h3 className="text-2xl font-semibold">Setting</h3>
      <TimerSettingInput />
    </div>
  );
}
