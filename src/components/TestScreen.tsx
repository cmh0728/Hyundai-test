import { useEffect, useMemo, useState } from "react";
import type { TestSession } from "../types";
import { getQuestionsByIds } from "../utils/questionSelector";
import { getRemainingSeconds } from "../utils/time";
import { saveSession } from "../utils/storage";
import ConfirmEndModal from "./ConfirmEndModal";
import ProgressBar from "./ProgressBar";
import QuestionCard from "./QuestionCard";
import QuestionNavigator from "./QuestionNavigator";
import Timer from "./Timer";

export default function TestScreen({
  session,
  modeName,
  onSessionChange,
  onSubmit,
}: {
  session: TestSession;
  modeName: string;
  onSessionChange: (session: TestSession) => void;
  onSubmit: (session: TestSession) => void;
}) {
  const questions = useMemo(() => getQuestionsByIds(session.selectedQuestionIds), [session.selectedQuestionIds]);
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    getRemainingSeconds(session.startedAt, session.durationSeconds)
  );
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = questions.filter((question) => session.answers[question.id]).length;
  const unansweredCount = questions.length - answeredCount;
  const progress = questions.length ? (answeredCount / questions.length) * 100 : 0;
  const currentQuestion = questions[session.currentIndex] ?? questions[0];

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const next = getRemainingSeconds(session.startedAt, session.durationSeconds);
      setRemainingSeconds(next);
      if (next <= 0 && !submitted) {
        setSubmitted(true);
        window.clearInterval(interval);
        window.alert("제한 시간이 종료되어 자동으로 결과 분석을 진행합니다.");
        onSubmit(session);
      }
    }, 500);

    return () => window.clearInterval(interval);
  }, [onSubmit, session, submitted]);

  const updateSession = (next: TestSession) => {
    saveSession(next);
    onSessionChange(next);
  };

  const moveTo = (index: number) => {
    updateSession({ ...session, currentIndex: Math.min(Math.max(index, 0), questions.length - 1) });
  };

  const selectAnswer = (value: number) => {
    const currentAnswer = session.answers[currentQuestion.id];
    const nextAnswers = { ...session.answers };
    if (currentAnswer === value) {
      delete nextAnswers[currentQuestion.id];
    } else {
      nextAnswers[currentQuestion.id] = value;
    }

    updateSession({ ...session, answers: nextAnswers });
  };

  const finish = () => {
    if (submitted) return;
    setSubmitted(true);
    onSubmit({ ...session, submitted: true });
  };

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-30 bg-navy-900 px-4 py-3 text-white shadow">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold">{modeName}</h1>
              <p className="text-xs text-slate-300">HMAT 스타일 인성검사 연습</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Timer remainingSeconds={remainingSeconds} />
              <div className="rounded-md bg-slate-800 px-3 py-2 text-sm">
                응답 완료 <strong>{answeredCount}</strong>
              </div>
              <div className="rounded-md bg-slate-800 px-3 py-2 text-sm">
                미응답 <strong>{unansweredCount}</strong>
              </div>
              <button type="button" onClick={() => setShowConfirm(true)} className="rounded-md bg-red-600 px-4 py-2 text-sm font-bold text-white">
                검사 종료
              </button>
            </div>
          </div>
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-xs text-slate-300">
              <span>진행률</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <ProgressBar value={progress} />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {currentQuestion && (
            <QuestionCard
              question={currentQuestion}
              current={session.currentIndex + 1}
              total={questions.length}
              selected={session.answers[currentQuestion.id]}
              onSelect={selectAnswer}
            />
          )}
          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => moveTo(session.currentIndex - 1)}
              disabled={session.currentIndex === 0}
              className="rounded-md border border-slate-300 bg-white px-5 py-2 font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              이전
            </button>
            <button
              type="button"
              onClick={() => moveTo(session.currentIndex + 1)}
              disabled={session.currentIndex >= questions.length - 1}
              className="rounded-md bg-navy-900 px-5 py-2 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              다음
            </button>
          </div>
        </div>
        <QuestionNavigator
          questions={questions}
          answers={session.answers}
          currentIndex={session.currentIndex}
          onMove={moveTo}
        />
      </div>

      {showConfirm && (
        <ConfirmEndModal
          hasUnanswered={unansweredCount > 0}
          onCancel={() => setShowConfirm(false)}
          onConfirm={finish}
        />
      )}
    </main>
  );
}
