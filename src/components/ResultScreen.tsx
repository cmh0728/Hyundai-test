import type { Dimension, TestResult } from "../types";
import { DIMENSION_LABELS } from "../utils/scoring";
import { formatDateTimeKorean, formatDurationKorean } from "../utils/time";
import RiskBadge from "./RiskBadge";
import ScoreBar from "./ScoreBar";

const reportDimensions: Dimension[] = [
  "safety_quality",
  "integrity",
  "responsibility",
  "collaboration",
  "data_driven",
  "tenacity",
  "agility",
  "stress_management",
  "social_norms",
];

const getRiskText = (score: number) => {
  if (score <= 30) return "낮음";
  if (score <= 55) return "보통";
  if (score <= 75) return "주의";
  return "높음";
};

const getReliabilityLabel = (score: number) => {
  if (score >= 90) return "매우 안정";
  if (score >= 80) return "안정";
  if (score >= 65) return "보통";
  if (score >= 40) return "낮음";
  return "해석 제한";
};

const getConsistencyLabel = (score: number) => {
  if (score >= 90) return "매우 일관적";
  if (score >= 80) return "일관적";
  if (score >= 65) return "일부 흔들림";
  if (score >= 40) return "주의 필요";
  return "낮음";
};

const displayScore = (score: number): number => Math.min(95, Math.max(0, Math.round(score)));

export default function ResultScreen({
  result,
  onHome,
  onHistory,
}: {
  result: TestResult;
  onHome: () => void;
  onHistory: () => void;
}) {
  const responseReliabilityScore = displayScore(result.responseReliabilityScore ?? 95);
  const consistencyScore = displayScore(result.consistencyScore ?? 0);
  const reliabilityLabel = getReliabilityLabel(responseReliabilityScore);
  const consistencyLabel = getConsistencyLabel(consistencyScore);
  const interpretationValidity = result.interpretationValidity ?? "해석 가능";
  const profilePatternNote = result.profilePatternNote ?? [];
  const isInvalidInterpretation = interpretationValidity === "해석 부적합";
  const isLowReliability = responseReliabilityScore < 40;
  const isStraightLineDetected =
    result.sameAnswerStreakMax >= result.totalQuestions * 0.5 || result.sameAnswerStreakMax >= 20;
  const isVeryFast = result.averageSecondsPerQuestion < 3.5;
  const isExtremeHeavy = result.extremeResponseRatio >= 45;
  const isNeutralHeavy = result.neutralResponseRatio >= 35;

  const metricCards = [
    { label: "일관성 점수", value: `${consistencyScore}점 / ${consistencyLabel}`, hint: "응답 흐름의 안정성" },
    { label: "응답 신뢰도", value: `${responseReliabilityScore}점 / ${reliabilityLabel}`, hint: "낮을수록 해석 제한" },
    { label: "해석 가능 여부", value: interpretationValidity, hint: "응답 패턴의 사용 가능성" },
    { label: "반사회적 응답 경향", value: `${displayScore(result.antiSocialRiskScore)}점`, hint: "높을수록 주의" },
    { label: "사회규범 위험 신호", value: `${displayScore(result.socialNormRiskScore)}점`, hint: "높을수록 주의" },
    { label: "인상관리 경향", value: `${displayScore(result.impressionManagementScore)}점`, hint: "높을수록 과장 가능성" },
    { label: "극단 응답 비율", value: `${result.extremeResponseRatio}%`, hint: "전체 응답 중 1번 또는 5번" },
    { label: "중립 응답 비율", value: `${result.neutralResponseRatio}%`, hint: "전체 응답 중 3번" },
    { label: "최장 동일응답 연속 수", value: `${result.sameAnswerStreakMax}문항`, hint: "같은 번호를 연속 선택한 최대 길이" },
    { label: "문항당 평균 응답 시간", value: `${result.averageSecondsPerQuestion.toFixed(1)}초` },
  ];

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="bg-navy-900 px-6 py-6 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-blue-200">비공식 자기진단용 연습 도구</p>
            <h1 className="text-2xl font-bold">결과 분석 화면</h1>
          </div>
          <div className="flex gap-2">
            <a href="#analysis" className="rounded-md bg-white px-4 py-2 text-sm font-bold text-navy-900">
              결과 분석 보기
            </a>
            <button type="button" onClick={onHistory} className="rounded-md bg-slate-700 px-4 py-2 text-sm font-bold text-white">
              이전 결과
            </button>
            <button type="button" onClick={onHome} className="rounded-md border border-slate-500 px-4 py-2 text-sm font-bold text-white">
              처음으로
            </button>
          </div>
        </div>
      </header>

      <div id="analysis" className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        {isInvalidInterpretation && (
          <section className="rounded-lg border border-red-200 bg-red-50 p-6 shadow-sm">
            <h2 className="text-xl font-bold text-red-800">
              응답 패턴이 지나치게 기계적이어서 성향 점수 해석의 신뢰도가 낮습니다.
            </h2>
            <p className="mt-3 leading-7 text-red-800">
              이 결과는 실제 성향을 의미하기보다, 동일 응답 반복·극단 응답·짧은 응답 시간으로 인해 신뢰도가 낮은 응답 패턴으로 해석됩니다.
            </p>
          </section>
        )}

        <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-950">종합 결과</h2>
            <RiskBadge level={result.riskLevel} />
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <Info label="검사 모드" value={result.mode} />
            <Info label="검사 일시" value={formatDateTimeKorean(result.submittedAt)} />
            <Info label="총 문항 수" value={`${result.totalQuestions}문항`} />
            <Info label="응답 문항 수" value={`${result.answeredCount}문항`} />
            <Info label="미응답 문항 수" value={`${result.unansweredCount}문항`} />
            <Info label="소요 시간" value={formatDurationKorean(result.completionSeconds)} />
            <Info label="종합 위험도" value={result.riskLevel} />
            <Info label="응답 신뢰도" value={`${responseReliabilityScore}점 / ${reliabilityLabel}`} />
            <Info label="일관성 점수" value={`${consistencyScore}점 / ${consistencyLabel}`} />
            <Info label="해석 가능 여부" value={interpretationValidity} />
          </div>
        </section>

        <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-xl font-bold text-slate-950">핵심 지표</h2>
            <p className="text-sm font-semibold text-slate-500">점수형 지표는 높을수록 해당 경향이 강합니다.</p>
          </div>
          <div className="grid gap-3 md:grid-cols-4">
            {metricCards.map((metric) => (
              <div key={metric.label} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-500">{metric.label}</p>
                <p className="mt-2 text-2xl font-bold text-slate-950">{metric.value}</p>
                {metric.hint && <p className="mt-1 text-xs font-semibold text-slate-500">{metric.hint}</p>}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-xl font-bold text-slate-950">응답 신뢰도 해석</h2>
            <p className="text-sm font-semibold text-slate-500">
              {responseReliabilityScore}점 / {reliabilityLabel}
            </p>
          </div>
          <ScoreBar label="응답 신뢰도" value={responseReliabilityScore} />
          <div className="mt-5 space-y-3 leading-7 text-slate-700">
            {isInvalidInterpretation ? (
              <p className="rounded-md bg-red-50 p-4 font-semibold text-red-800">
                성향 점수보다 응답 태도 문제가 더 크게 나타납니다. 실제 검사에서는 결과 해석 자체가 제한될 수 있습니다.
              </p>
            ) : interpretationValidity === "해석 신뢰도 낮음" ? (
              <p className="rounded-md bg-orange-50 p-4 font-semibold text-orange-800">
                일부 성향 해석은 가능하지만 응답 패턴의 안정성이 낮아 결과를 조심해서 보아야 합니다.
              </p>
            ) : interpretationValidity === "주의 필요" ? (
              <p className="rounded-md bg-blue-50 p-4 font-semibold text-blue-800">
                전반적인 해석은 가능하지만 일부 응답 습관이 결과에 영향을 주었을 수 있습니다.
              </p>
            ) : (
              <p className="rounded-md bg-emerald-50 p-4 font-semibold text-emerald-800">
                응답 패턴이 비교적 안정적이어서 성향 점수 해석이 가능합니다.
              </p>
            )}
            {isStraightLineDetected && (
              <p>동일한 선택지가 과도하게 반복되어 실제 성향 분석보다 응답 태도 문제가 더 크게 나타납니다.</p>
            )}
            {isVeryFast && (
              <p>문항당 평균 응답 시간이 매우 짧아 문항을 충분히 읽지 않았을 가능성이 있습니다.</p>
            )}
            {isExtremeHeavy && (
              <p>1번 또는 5번 응답이 과도하게 많아 실제 성향보다 강하게 표현되었을 가능성이 있습니다.</p>
            )}
            {isNeutralHeavy && (
              <p>3번 응답이 과도하게 많아 판단을 유보하거나 문항 구분을 충분히 하지 않은 패턴으로 보일 수 있습니다.</p>
            )}
          </div>
        </section>

        {isLowReliability && (
          <section className="rounded-lg border border-orange-200 bg-orange-50 p-6 shadow-sm">
            <h2 className="text-xl font-bold text-orange-900">성향 점수 해석 제한</h2>
            <p className="mt-3 leading-7 text-orange-900">
              응답 신뢰도가 낮아 아래 성향별 점수는 실제 성향을 의미한다고 보기 어렵습니다. 동일 응답 반복, 극단 응답, 짧은 응답 시간으로 인해 성향 분석보다 응답 태도 문제가 더 크게 나타납니다.
            </p>
          </section>
        )}

        <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-xl font-bold text-slate-950">성향별 점수</h2>
            <p className="text-sm font-semibold text-slate-500">
              {isLowReliability ? "응답 신뢰도 문제로 해석이 제한됩니다." : "각 성향 점수는 높을수록 해당 성향이 강합니다."}
            </p>
          </div>
          <div className={`space-y-4 ${isLowReliability ? "opacity-45" : ""}`}>
            {reportDimensions.map((dimension) => (
              <div key={dimension} className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-700">{DIMENSION_LABELS[dimension]}</span>
                  {isLowReliability && (
                    <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-800">
                      해석 제한
                    </span>
                  )}
                </div>
                <ScoreBar label="" value={displayScore(result.dimensionScores[dimension] ?? 0)} />
              </div>
            ))}
          </div>
        </section>

        {profilePatternNote.length > 0 && (
          <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="mb-4 text-xl font-bold text-slate-950">응답 프로필 메모</h2>
            <ul className="space-y-2">
              {profilePatternNote.map((note) => (
                <li key={note} className="rounded-md bg-blue-50 p-3 text-sm font-semibold leading-6 text-blue-900">
                  {note}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-xl font-bold text-slate-950">주의 신호</h2>
          {result.warnings.length ? (
            <ul className="space-y-2">
              {result.warnings.map((warning) => (
                <li key={warning} className="rounded-md bg-orange-50 p-3 text-sm font-semibold text-orange-800">
                  {warning}
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-md bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
              현재 응답에서는 뚜렷한 주의 신호가 크게 나타나지 않았습니다.
            </p>
          )}
        </section>

        <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-xl font-bold text-slate-950">일관성 의심 문항</h2>
          {result.inconsistentGroups.length ? (
            <div className="space-y-4">
              {result.inconsistentGroups.map((group) => (
                <div key={group.groupId} className="rounded-lg border border-slate-200 p-4">
                  <div className="mb-3 flex justify-between gap-3">
                    <p className="font-bold text-slate-900">심각도 {group.severity}</p>
                    <p className="text-sm text-slate-600">{group.explanation}</p>
                  </div>
                  <div className="space-y-2">
                    {group.questions.map((question) => (
                      <div key={question.id} className="rounded-md bg-slate-50 p-3 text-sm">
                        <p className="font-semibold text-slate-900">{question.text}</p>
                        <p className="mt-1 text-slate-600">
                          선택 답변 {question.answer} / 조정 점수 {question.adjustedScore}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600">강하게 의심되는 일관성 충돌 문항은 발견되지 않았습니다.</p>
          )}
        </section>

        <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-xl font-bold text-slate-950">반사회적 응답 경향 해석</h2>
          <p className="rounded-md bg-slate-50 p-4 leading-7 text-slate-700">
            이 지표는 임상적 의미의 반사회성을 뜻하지 않습니다. 조직 생활에서 규칙, 책임, 타인 배려, 정직성 측면에서 위험하게 해석될 수 있는 응답 패턴을 연습용으로 계산한 값입니다.
          </p>
          <p className="mt-4 font-bold text-slate-950">
            현재 수준: {getRiskText(result.antiSocialRiskScore)}
          </p>
          {isLowReliability ? (
            <p className="mt-3 rounded-md bg-orange-50 p-4 font-semibold leading-7 text-orange-900">
              현재 응답 패턴에서는 반사회적 응답 경향 점수도 제한적으로만 참고해야 합니다. 동일 응답 반복과 짧은 응답 시간 때문에 실제 성향보다 응답 방식 문제가 더 크게 반영되었습니다.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {result.feedback.map((item) => (
                <li key={item} className="leading-7 text-slate-700">{item}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-xl font-bold text-slate-950">차량제어/자율주행 개발 직무 관점 요약</h2>
          {isLowReliability ? (
            <p className="rounded-md bg-orange-50 p-4 font-semibold leading-7 text-orange-900">
              응답 신뢰도가 낮아 차량제어/자율주행 개발 직무 적합성 해석은 제한적입니다. 다시 연습할 때는 문항을 충분히 읽고 실제 업무 기준에 맞춰 응답하는 것이 필요합니다.
            </p>
          ) : (
            <ul className="space-y-2">
              {result.engineeringFitSummary.map((item) => (
                <li key={item} className="rounded-md bg-blue-50 p-3 text-sm font-semibold leading-6 text-blue-900">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 text-xl font-bold text-slate-950">최종 조언</h2>
          <ul className="space-y-3 leading-7 text-slate-700">
            <li>인성검사는 이상적인 사람처럼 보이기 위한 시험이 아니라, 일관된 업무 성향을 확인하는 검사에 가깝습니다.</li>
            <li>답변을 조작하기보다 실제 업무 상황에서의 본인 행동 기준을 일관되게 떠올리는 것이 좋습니다.</li>
            <li>특히 엔지니어링 직무에서는 안전, 품질, 책임감, 협업, 데이터 기반 문제 해결 태도가 중요합니다.</li>
            <li>너무 극단적인 답변이나 지나치게 좋은 사람처럼 보이는 답변은 오히려 부자연스럽게 해석될 수 있습니다.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-1 font-bold text-slate-950">{value}</p>
    </div>
  );
}
