import type { Answers, Question } from "../types";

export default function QuestionNavigator({
  questions,
  answers,
  currentIndex,
  onMove,
}: {
  questions: Question[];
  answers: Answers;
  currentIndex: number;
  onMove: (index: number) => void;
}) {
  return (
    <aside className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="mb-3 text-sm font-bold text-slate-800">문항 이동</div>
      <div className="grid grid-cols-10 gap-1.5 lg:grid-cols-8">
        {questions.map((question, index) => {
          const answered = Boolean(answers[question.id]);
          const current = index === currentIndex;
          return (
            <button
              key={question.id}
              type="button"
              onClick={() => onMove(index)}
              className={`h-8 rounded text-xs font-semibold ${
                current
                  ? "bg-navy-900 text-white"
                  : answered
                    ? "bg-blue-100 text-blue-800 hover:bg-blue-200"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
