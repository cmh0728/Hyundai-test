const options = [
  { value: 1, label: "전혀 아니다" },
  { value: 2, label: "아니다" },
  { value: 3, label: "보통이다" },
  { value: 4, label: "그렇다" },
  { value: 5, label: "매우 그렇다" },
];

export default function LikertScale({
  selected,
  onSelect,
}: {
  selected?: number;
  onSelect: (value: number) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onSelect(option.value)}
          className={`min-h-16 rounded-lg border px-3 py-3 text-center text-sm font-semibold transition ${
            selected === option.value
              ? "border-blue-700 bg-blue-700 text-white shadow-sm"
              : "border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50"
          }`}
        >
          <span className="block text-lg">{option.value}</span>
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  );
}
