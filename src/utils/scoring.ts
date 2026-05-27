import type { Answers, Dimension, InconsistentGroup, Question, TestMode, TestResult } from "../types";

const dimensions: Dimension[] = [
  "safety_quality",
  "integrity",
  "responsibility",
  "collaboration",
  "data_driven",
  "tenacity",
  "agility",
  "stress_management",
  "social_norms",
  "anti_social_risk",
  "impression_management",
];

const positiveDimensions: Dimension[] = [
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

export const DIMENSION_LABELS: Record<Dimension, string> = {
  safety_quality: "안전/품질",
  integrity: "정직성",
  responsibility: "책임감",
  collaboration: "협업성",
  data_driven: "데이터 기반 사고",
  tenacity: "끈기",
  agility: "민첩성",
  stress_management: "스트레스 대응",
  social_norms: "사회규범 인식",
  anti_social_risk: "반사회적 응답 경향",
  impression_management: "인상관리 경향",
};

const toPercent = (average: number): number => Math.round(((average - 1) / 4) * 100);

export const getAdjustedScore = (question: Question, answer: number): number =>
  question.reverseScored ? 6 - answer : answer;

const average = (values: number[]): number =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 3;

const clampCalibratedScore = (score: number): number => Math.min(95, Math.max(0, Math.round(score)));

const getScoreRange = (values: number[]): number => {
  if (!values.length) return 0;
  return Math.max(...values) - Math.min(...values);
};

const getRiskLabel = (score: number): "낮음" | "보통" | "주의" | "높음" => {
  if (score <= 30) return "낮음";
  if (score <= 55) return "보통";
  if (score <= 75) return "주의";
  return "높음";
};

const getInterpretationValidity = (
  responseReliabilityScore: number
): TestResult["interpretationValidity"] => {
  if (responseReliabilityScore >= 80) return "해석 가능";
  if (responseReliabilityScore >= 60) return "주의 필요";
  if (responseReliabilityScore >= 40) return "해석 신뢰도 낮음";
  return "해석 부적합";
};

const getSameAnswerStreakMax = (questions: Question[], answers: Answers): number => {
  let max = 0;
  let current = 0;
  let previous: number | null = null;

  questions.forEach((question) => {
    const answer = answers[question.id];
    if (!answer) {
      previous = null;
      current = 0;
      return;
    }
    current = answer === previous ? current + 1 : 1;
    previous = answer;
    max = Math.max(max, current);
  });

  return max;
};

const getConsistency = (questions: Question[], answers: Answers) => {
  const groups = new Map<string, Question[]>();
  questions.forEach((question) => {
    if (!question.consistencyGroup || !answers[question.id]) return;
    groups.set(question.consistencyGroup, [...(groups.get(question.consistencyGroup) ?? []), question]);
  });

  const penalties: number[] = [];
  const inconsistentGroups: InconsistentGroup[] = [];

  groups.forEach((groupQuestions, groupId) => {
    if (groupQuestions.length < 2) return;
    const scored = groupQuestions.map((question) => ({
      id: question.id,
      text: question.text,
      answer: answers[question.id],
      adjustedScore: getAdjustedScore(question, answers[question.id]),
    }));

    const diffs: number[] = [];
    for (let outer = 0; outer < scored.length; outer += 1) {
      for (let inner = outer + 1; inner < scored.length; inner += 1) {
        diffs.push(Math.abs(scored[outer].adjustedScore - scored[inner].adjustedScore));
      }
    }

    const maxDiff = Math.max(...diffs);
    const averageDiff = average(diffs);
    const penalty = diffs.map((diff) => (diff >= 4 ? 30 : diff >= 3 ? 18 : diff >= 2 ? 8 : 0));
    penalties.push(...penalty);

    if (averageDiff >= 2.5) {
      inconsistentGroups.push({
        groupId,
        questions: scored,
        severity: maxDiff >= 4 ? "강함" : maxDiff >= 3 ? "중간" : "약함",
        explanation: "두 문항은 유사한 태도를 측정하지만 응답 방향이 다르게 나타났습니다.",
      });
    }
  });

  return {
    consistencyScore: Math.max(0, Math.round(100 - average(penalties))),
    inconsistentGroups,
  };
};

export const calculateResult = ({
  questions,
  answers,
  startedAt,
  submittedAt,
  mode,
}: {
  questions: Question[];
  answers: Answers;
  startedAt: string;
  submittedAt: string;
  mode: TestMode;
}): TestResult => {
  const answeredQuestions = questions.filter((question) => answers[question.id]);
  const answeredCount = answeredQuestions.length;
  const totalQuestions = questions.length;
  const unansweredCount = totalQuestions - answeredCount;
  const completionSeconds = Math.max(
    0,
    Math.floor((new Date(submittedAt).getTime() - new Date(startedAt).getTime()) / 1000)
  );

  const dimensionScores = Object.fromEntries(
    dimensions.map((dimension) => {
      const values = questions
        .filter((question) => question.dimension === dimension && answers[question.id])
        .map((question) => getAdjustedScore(question, answers[question.id]));
      return [dimension, clampCalibratedScore(toPercent(average(values)))];
    })
  ) as Record<string, number>;
  const positiveDimensionScores = positiveDimensions.map((dimension) => dimensionScores[dimension] ?? 50);
  const positiveDimensionRange = getScoreRange(positiveDimensionScores);

  const antiSocialRiskScore = dimensionScores.anti_social_risk ?? 50;
  const integrityScore = dimensionScores.integrity ?? 50;
  const responsibilityScore = dimensionScores.responsibility ?? 50;
  const socialNormsScore = dimensionScores.social_norms ?? 50;
  const socialNormRiskScore = Math.round(
    antiSocialRiskScore * 0.4 +
      (100 - integrityScore) * 0.25 +
      (100 - responsibilityScore) * 0.2 +
      (100 - socialNormsScore) * 0.15
  );

  const socialDesirabilityQuestions = questions.filter(
    (question) => question.socialDesirability && answers[question.id]
  );
  const impressionManagementScore = Math.round(
    socialDesirabilityQuestions.length
      ? average(socialDesirabilityQuestions.map((question) => answers[question.id] >= 5 ? 100 : answers[question.id] >= 4 ? 70 : answers[question.id] === 3 ? 35 : 0))
      : dimensionScores.impression_management ?? 0
  );

  const rawAnswers = answeredQuestions.map((question) => answers[question.id]);
  const extremeResponseRatio = answeredCount
    ? Math.round((rawAnswers.filter((answer) => answer === 1 || answer === 5).length / answeredCount) * 100)
    : 0;
  const neutralResponseRatio = answeredCount
    ? Math.round((rawAnswers.filter((answer) => answer === 3).length / answeredCount) * 100)
    : 0;
  const sameAnswerStreakMax = getSameAnswerStreakMax(questions, answers);
  const averageSecondsPerQuestion = answeredCount ? completionSeconds / answeredCount : 0;
  const { consistencyScore: groupConsistencyScore, inconsistentGroups } = getConsistency(questions, answers);
  const extremeResponseValueRatio = extremeResponseRatio / 100;
  const neutralResponseValueRatio = neutralResponseRatio / 100;
  const unansweredRatio = totalQuestions ? unansweredCount / totalQuestions : 0;

  let responseReliabilityScore = 100;
  if (sameAnswerStreakMax >= totalQuestions * 0.8) responseReliabilityScore -= 60;
  else if (sameAnswerStreakMax >= totalQuestions * 0.5) responseReliabilityScore -= 40;
  else if (sameAnswerStreakMax >= 20) responseReliabilityScore -= 25;
  else if (sameAnswerStreakMax >= 15) responseReliabilityScore -= 15;

  if (extremeResponseValueRatio >= 0.9) responseReliabilityScore -= 35;
  else if (extremeResponseValueRatio >= 0.7) responseReliabilityScore -= 25;
  else if (extremeResponseValueRatio >= 0.45) responseReliabilityScore -= 15;

  if (neutralResponseValueRatio >= 0.7) responseReliabilityScore -= 35;
  else if (neutralResponseValueRatio >= 0.5) responseReliabilityScore -= 25;
  else if (neutralResponseValueRatio >= 0.35) responseReliabilityScore -= 15;

  if (averageSecondsPerQuestion < 1.5) responseReliabilityScore -= 35;
  else if (averageSecondsPerQuestion < 2.5) responseReliabilityScore -= 25;
  else if (averageSecondsPerQuestion < 3.5) responseReliabilityScore -= 15;

  if (inconsistentGroups.length >= 8) responseReliabilityScore -= 30;
  else if (inconsistentGroups.length >= 5) responseReliabilityScore -= 20;
  else if (inconsistentGroups.length >= 3) responseReliabilityScore -= 10;

  if (unansweredRatio >= 0.15) responseReliabilityScore -= 30;
  else if (unansweredRatio >= 0.1) responseReliabilityScore -= 20;
  else if (unansweredRatio >= 0.05) responseReliabilityScore -= 10;

  let calibrationPenalty = 0;
  if (answeredCount >= 100) calibrationPenalty += 3;
  if (extremeResponseValueRatio < 0.03) calibrationPenalty += 2;
  if (neutralResponseValueRatio < 0.08) calibrationPenalty += 2;
  if (positiveDimensionRange <= 15) calibrationPenalty += 3;
  responseReliabilityScore = clampCalibratedScore(responseReliabilityScore - calibrationPenalty);
  const interpretationValidity = getInterpretationValidity(responseReliabilityScore);

  let consistencyScore = groupConsistencyScore;
  if (sameAnswerStreakMax >= totalQuestions * 0.8) consistencyScore -= 50;
  else if (sameAnswerStreakMax >= totalQuestions * 0.5) consistencyScore -= 35;
  if (extremeResponseValueRatio >= 0.9) consistencyScore -= 25;
  if (neutralResponseValueRatio >= 0.7) consistencyScore -= 25;
  if (averageSecondsPerQuestion < 1.5) consistencyScore -= 25;
  if (inconsistentGroups.length === 0) {
    consistencyScore = Math.min(consistencyScore, 95);
    if (sameAnswerStreakMax >= 6) consistencyScore -= 2;
    if (answeredCount >= 120) consistencyScore -= 2;
  }
  consistencyScore = clampCalibratedScore(consistencyScore);

  const profilePatternNote: string[] = [];
  if (
    responseReliabilityScore >= 85 &&
    impressionManagementScore < 30 &&
    socialNormRiskScore < 35 &&
    positiveDimensionScores.every((score) => score >= 60 && score <= 80) &&
    positiveDimensionRange <= 15
  ) {
    profilePatternNote.push(
      "전반적으로 안정적인 응답 패턴입니다. 다만 주요 성향 점수가 비슷한 범위에 몰려 있어, 자기표현이 비교적 조심스럽고 균형 지향적으로 나타납니다."
    );
  }

  const warnings: string[] = [];
  if (inconsistentGroups.length > 0) warnings.push("유사한 문항에서 서로 다른 방향의 응답이 발견되었습니다.");
  if (extremeResponseRatio >= 45) warnings.push("극단 응답 비율이 높습니다. 실제 성향보다 강하게 표현했을 가능성이 있습니다.");
  if (neutralResponseRatio >= 35) warnings.push("중립 응답이 많습니다. 판단을 회피하는 패턴으로 보일 수 있습니다.");
  if (socialNormRiskScore >= 56) warnings.push("사회규범 관련 위험 신호가 높게 나타났습니다.");
  if (averageSecondsPerQuestion < 3) warnings.push("응답 속도가 지나치게 빠릅니다. 문항을 충분히 읽지 않았을 가능성이 있습니다.");
  if (sameAnswerStreakMax >= 15) warnings.push("동일한 응답이 과도하게 반복되었습니다.");
  if (unansweredRatio > 0.1) warnings.push("미응답 문항이 많아 결과 해석의 신뢰도가 낮아질 수 있습니다.");
  if (sameAnswerStreakMax >= 20) warnings.push("동일한 선택지가 매우 길게 반복되어 기계적인 응답으로 보일 수 있습니다.");
  if (averageSecondsPerQuestion < 2.5) warnings.push("문항당 평균 응답 시간이 매우 짧습니다.");
  if (impressionManagementScore >= 70) warnings.push("좋아 보이는 답변을 과도하게 선택한 패턴이 있습니다.");
  if (interpretationValidity === "해석 부적합") {
    warnings.push("응답 신뢰도가 매우 낮아 실제 검사에서는 불성실 응답으로 해석될 수 있습니다.");
  }

  let riskLevel: TestResult["riskLevel"];
  if (interpretationValidity === "해석 부적합") {
    riskLevel = "높음";
  } else if (socialNormRiskScore >= 76 || antiSocialRiskScore >= 76 || consistencyScore < 50) {
    riskLevel = "높음";
  } else if (socialNormRiskScore >= 56 || antiSocialRiskScore >= 56 || consistencyScore < 65) {
    riskLevel = "주의";
  } else if (socialNormRiskScore >= 31 || consistencyScore < 80) {
    riskLevel = "보통";
  } else {
    riskLevel = "낮음";
  }

  const antiSocialLabel = getRiskLabel(antiSocialRiskScore);
  const feedback =
    responseReliabilityScore < 40
      ? [
          "응답 신뢰도가 낮아 성향 점수보다 응답 방식 자체를 먼저 점검해야 합니다.",
          "동일 응답 반복, 극단 응답, 짧은 응답 시간으로 인해 실제 성향 해석은 제한적입니다.",
        ]
      : [
          antiSocialLabel === "낮음"
            ? "조직 규범과 책임을 중시하는 응답 경향이 안정적으로 나타납니다."
            : antiSocialLabel === "보통"
              ? "대체로 무난하지만 일부 상황에서 규칙이나 책임보다 개인 판단을 우선하는 응답이 보입니다."
              : antiSocialLabel === "주의"
                ? "규칙 준수, 책임 인정, 갈등 대응 관련 문항에서 주의가 필요한 응답 패턴이 있습니다."
                : "조직 내 신뢰, 책임, 협업 측면에서 위험하게 해석될 수 있는 응답이 많습니다.",
          consistencyScore >= 80
            ? "유사 문항 간 응답 흐름이 비교적 안정적입니다."
            : "유사 문항 간 응답 차이가 있어 실제 기준을 더 명확히 떠올릴 필요가 있습니다.",
        ];

  const engineeringFitSummary =
    responseReliabilityScore < 40
      ? [
          "응답 신뢰도가 낮아 차량제어/자율주행 개발 직무 적합성 해석은 제한적입니다.",
          "다시 연습할 때는 문항을 읽고 실제 업무 기준에 맞춰 선택지를 분산해 응답하는 것이 필요합니다.",
        ]
      : [
          dimensionScores.safety_quality >= 70
            ? "안전과 품질을 우선하는 응답 경향은 차량제어 개발 직무와 잘 맞습니다."
            : "안전/품질 점수가 낮으면 검증 중심의 차량제어 개발 환경에서는 보완이 필요합니다.",
          dimensionScores.data_driven >= 70
            ? "데이터 기반 판단 점수가 높아 제어 로직 검증 및 개선 업무와 연결성이 있습니다."
            : "데이터 기반 판단이 약하면 로그, 수치, 검증 결과를 기준으로 판단하는 습관을 강화하는 것이 좋습니다.",
          dimensionScores.responsibility < 55 || dimensionScores.integrity < 55
            ? "책임감 또는 정직성 점수가 낮으면 양산 개발 환경에서는 위험 신호로 해석될 수 있습니다."
            : "책임감과 정직성 응답은 양산 개발 환경에서 요구되는 기본 신뢰와 연결됩니다.",
          dimensionScores.collaboration < 55
            ? "협업 점수가 낮으면 다부서 검증과 문제 해결 과정에서 약점으로 보일 수 있습니다."
            : "협업 성향은 다부서 검증과 이슈 조율 과정에 긍정적으로 연결됩니다.",
          dimensionScores.stress_management < 55
            ? "스트레스 대응 점수가 낮으면 일정 압박이나 반복 디버깅 상황에서 흔들릴 가능성이 있습니다."
            : "스트레스 상황에서도 절차와 판단 기준을 유지하려는 응답이 나타납니다.",
          dimensionScores.tenacity >= 70
            ? "끈기 점수가 높아 반복 디버깅과 원인 추적 업무에 적합한 응답 경향이 보입니다."
            : "끈기 점수가 낮으면 장기 이슈 추적과 재발 방지 과정에서 보완이 필요할 수 있습니다.",
        ];

  return {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    mode: mode.name,
    startedAt,
    submittedAt,
    totalQuestions,
    answeredCount,
    unansweredCount,
    completionSeconds,
    dimensionScores,
    consistencyScore,
    responseReliabilityScore,
    interpretationValidity,
    antiSocialRiskScore,
    socialNormRiskScore,
    impressionManagementScore,
    extremeResponseRatio,
    neutralResponseRatio,
    sameAnswerStreakMax,
    averageSecondsPerQuestion,
    riskLevel,
    warnings,
    profilePatternNote,
    inconsistentGroups,
    feedback,
    engineeringFitSummary,
  };
};
