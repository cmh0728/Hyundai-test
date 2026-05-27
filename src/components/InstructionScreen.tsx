export default function InstructionScreen({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const instructions = [
    "본 검사는 공식 HMAT이 아닌 비공식 연습용 검사입니다.",
    "문항을 읽고 본인의 평소 행동과 가장 가까운 답변을 선택하세요.",
    "좋아 보이는 답을 고르기보다 실제 업무 상황에서의 본인 행동 기준을 떠올리는 것이 중요합니다.",
    "검사 중에는 결과나 점수가 표시되지 않습니다.",
    "검사 종료 후 응답 패턴을 바탕으로 일관성, 사회규범 위험 신호, 책임감, 협업성 등을 분석합니다.",
    "제한시간이 종료되면 자동으로 제출됩니다.",
  ];

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-navy-900 px-6 py-6 text-white">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-2xl font-bold">검사 안내</h1>
        </div>
      </header>
      <section className="mx-auto max-w-4xl px-6 py-8">
        <div className="rounded-lg bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <ul className="space-y-4">
            {instructions.map((instruction) => (
              <li key={instruction} className="flex gap-3 leading-7 text-slate-700">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                <span>{instruction}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex justify-between">
            <button type="button" onClick={onBack} className="rounded-md border border-slate-300 px-4 py-2 font-semibold text-slate-700">
              이전
            </button>
            <button type="button" onClick={onNext} className="rounded-md bg-navy-900 px-6 py-2 font-bold text-white">
              다음
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
