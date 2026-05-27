import type { TestResult } from "../types";

const colorMap: Record<TestResult["riskLevel"], string> = {
  낮음: "bg-emerald-100 text-emerald-700 border-emerald-200",
  보통: "bg-blue-100 text-blue-700 border-blue-200",
  주의: "bg-orange-100 text-orange-700 border-orange-200",
  높음: "bg-red-100 text-red-700 border-red-200",
};

export default function RiskBadge({ level }: { level: TestResult["riskLevel"] }) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-sm font-semibold ${colorMap[level]}`}>
      {level}
    </span>
  );
}
