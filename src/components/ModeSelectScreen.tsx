import type { TestModeId } from "../types";
import { TEST_MODES } from "../utils/questionSelector";

export default function ModeSelectScreen({
  onSelect,
  onBack,
}: {
  onSelect: (modeId: TestModeId) => void;
  onBack: () => void;
}) {
  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-navy-900 px-6 py-6 text-white">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-2xl font-bold">검사 모드를 선택하세요</h1>
        </div>
      </header>
      <section className="mx-auto grid max-w-5xl gap-4 px-6 py-8 md:grid-cols-2">
        {TEST_MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => onSelect(mode.id)}
            className="rounded-lg bg-white p-6 text-left shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <h2 className="text-xl font-bold text-slate-950">{mode.name}</h2>
            <p className="mt-3 text-sm font-semibold text-blue-700">
              {mode.questionCount}문항 / {mode.minutes}분
            </p>
            <p className="mt-3 leading-7 text-slate-600">{mode.purpose}</p>
          </button>
        ))}
        <div className="md:col-span-2">
          <button type="button" onClick={onBack} className="rounded-md border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700">
            이전
          </button>
        </div>
      </section>
    </main>
  );
}
