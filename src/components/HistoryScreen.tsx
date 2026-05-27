import { useState } from "react";
import type { TestResult } from "../types";
import { clearHistory, deleteResult, loadHistory } from "../utils/storage";
import { formatDateTimeKorean } from "../utils/time";
import RiskBadge from "./RiskBadge";

const displayScore = (score: number): number => Math.min(95, Math.max(0, Math.round(score)));

export default function HistoryScreen({
  onBack,
  onView,
}: {
  onBack: () => void;
  onView: (result: TestResult) => void;
}) {
  const [history, setHistory] = useState<TestResult[]>(() => loadHistory());

  const remove = (id: string) => {
    deleteResult(id);
    setHistory(loadHistory());
  };

  const removeAll = () => {
    clearHistory();
    setHistory([]);
  };

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-navy-900 px-6 py-6 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <h1 className="text-2xl font-bold">이전 결과</h1>
          <button type="button" onClick={onBack} className="rounded-md border border-slate-500 px-4 py-2 text-sm font-bold">
            처음으로
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-8">
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={removeAll}
            disabled={!history.length}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            전체 기록 삭제
          </button>
        </div>

        {history.length ? (
          <div className="space-y-3">
            {history.map((result) => (
              <article key={result.id} className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">검사 일시 {formatDateTimeKorean(result.submittedAt)}</p>
                    <h2 className="mt-1 text-lg font-bold text-slate-950">{result.mode}</h2>
                    <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-700">
                      <span>일관성 점수 {displayScore(result.consistencyScore)}</span>
                      <span>반사회적 응답 경향 {displayScore(result.antiSocialRiskScore)}</span>
                      <span>사회규범 위험 신호 {displayScore(result.socialNormRiskScore)}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <RiskBadge level={result.riskLevel} />
                    <button type="button" onClick={() => onView(result)} className="rounded-md bg-navy-900 px-4 py-2 text-sm font-bold text-white">
                      결과 상세 보기
                    </button>
                    <button type="button" onClick={() => remove(result.id)} className="rounded-md border border-red-200 px-4 py-2 text-sm font-bold text-red-700">
                      삭제
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-lg bg-white p-8 text-center text-slate-600 shadow-sm ring-1 ring-slate-200">
            저장된 이전 결과가 없습니다.
          </div>
        )}
      </section>
    </main>
  );
}
