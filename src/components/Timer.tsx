import { formatSeconds } from "../utils/time";

export default function Timer({ remainingSeconds }: { remainingSeconds: number }) {
  const urgent = remainingSeconds <= 180;
  return (
    <div className={`rounded-md px-3 py-2 text-sm font-bold ${urgent ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-900"}`}>
      남은 시간 {formatSeconds(remainingSeconds)}
    </div>
  );
}
