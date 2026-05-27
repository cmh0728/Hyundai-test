export default function ScoreBar({ label, value }: { label: string; value: number }) {
  const displayValue = Math.round(value);

  return (
    <div>
      <div className={`flex items-center justify-between text-sm ${label ? "mb-1" : ""}`}>
        {label ? <span className="font-semibold text-slate-700">{label}</span> : <span />}
        <span className="font-bold text-slate-950">{displayValue}점</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </div>
    </div>
  );
}
