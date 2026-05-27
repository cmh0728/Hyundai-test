export default function StartScreen({
  onStart,
  onHistory,
}: {
  onStart: () => void;
  onHistory: () => void;
}) {
  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-navy-900 px-6 py-10 text-white">
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-semibold text-blue-200">비공식 자기진단용 연습 도구</p>
          <h1 className="mt-2 text-4xl font-bold">HMAT 스타일 인성검사 연습</h1>
        </div>
      </header>
      <section className="mx-auto max-w-5xl px-6 py-10">
        <div className="rounded-lg bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <p className="text-lg leading-8 text-slate-700">
            공식 HMAT이 아닌 로컬 연습용 검사입니다. 실제 검사 결과를 예측하지 않으며, 응답 패턴을 바탕으로 자기 점검용 분석만 제공합니다.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={onStart} className="rounded-md bg-navy-900 px-6 py-3 font-bold text-white">
              검사 시작
            </button>
            <button type="button" onClick={onHistory} className="rounded-md border border-slate-300 bg-white px-6 py-3 font-bold text-slate-800">
              이전 결과 보기
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
