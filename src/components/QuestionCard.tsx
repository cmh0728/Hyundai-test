import type { Question } from "../types";
import LikertScale from "./LikertScale";

export default function QuestionCard({
  question,
  current,
  total,
  selected,
  onSelect,
}: {
  question: Question;
  current: number;
  total: number;
  selected?: number;
  onSelect: (value: number) => void;
}) {
  return (
    <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="mb-4 text-sm font-semibold text-blue-700">
        {current} / {total}
      </div>
      <h2 className="mb-8 min-h-20 text-2xl font-semibold leading-relaxed text-slate-950">{question.text}</h2>
      <LikertScale selected={selected} onSelect={onSelect} />
    </section>
  );
}
