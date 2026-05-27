import type { TestMode } from "../types";

export default function ReadyScreen({
  mode,
  onStart,
  onBack,
}: {
  mode: TestMode;
  onStart: () => void;
  onBack: () => void;
}) {
  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-navy-900 px-6 py-6 text-white">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-2xl font-bold">검사 시작 대기</h1>
        </div>
      </header>
      <section className="mx-auto max-w-4xl px-6 py-8">
        <div className="rounded-lg bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
          <h2 className="text-2xl font-bold text-slate-950">{mode.name}</h2>
          <p className="mt-3 font-semibold text-blue-700">
            {mode.questionCount}문항 / {mode.minutes}분
          </p>
          <p className="mt-6 text-lg text-slate-700">준비가 완료되면 아래 버튼을 눌러 검사를 시작하세요.</p>
          <div className="mt-8 flex justify-center gap-3">
            <button type="button" onClick={onBack} className="rounded-md border border-slate-300 px-4 py-2 font-semibold text-slate-700">
              이전
            </button>
            <button type="button" onClick={onStart} className="rounded-md bg-navy-900 px-8 py-3 font-bold text-white">
              시험 시작
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
