import { questions } from "../src/data/questions.ts";
import { calculateResult } from "../src/utils/scoring.ts";

const selectedQuestions = questions.slice(0, 60);
const mode = {
  id: "quick",
  name: "빠른 연습 모드",
  questionCount: 60,
  minutes: 20,
  purpose: "핵심 문항을 빠르게 풀며 응답 패턴을 점검",
};

const makeTime = (seconds) => {
  const submittedAt = new Date("2026-05-27T12:00:00.000Z");
  const startedAt = new Date(submittedAt.getTime() - seconds * 1000);
  return {
    startedAt: startedAt.toISOString(),
    submittedAt: submittedAt.toISOString(),
  };
};

const buildAnswers = (valueFactory) =>
  Object.fromEntries(selectedQuestions.map((question, index) => [question.id, valueFactory(question, index)]));

const assertCase = (condition, message) => {
  if (!condition) {
    throw new Error(message);
  }
};

const runCase = (name, answers, seconds) => {
  const { startedAt, submittedAt } = makeTime(seconds);
  const result = calculateResult({
    questions: selectedQuestions,
    answers,
    startedAt,
    submittedAt,
    mode,
  });
  console.log(
    `${name}: 위험도=${result.riskLevel}, 응답신뢰도=${result.responseReliabilityScore}, 해석=${result.interpretationValidity}, 일관성=${result.consistencyScore}`
  );
  return result;
};

const allFive = runCase("모두 5번", buildAnswers(() => 5), 60);
assertCase(allFive.riskLevel === "높음", "모두 5번: 종합 위험도는 높음이어야 합니다.");
assertCase(allFive.responseReliabilityScore < 30, "모두 5번: 응답 신뢰도는 30점 미만이어야 합니다.");
assertCase(allFive.interpretationValidity === "해석 부적합", "모두 5번: 해석 부적합이어야 합니다.");
assertCase(allFive.consistencyScore < 30, "모두 5번: 일관성 점수는 30점 미만이어야 합니다.");
assertCase(
  allFive.warnings.some((warning) => warning.includes("동일한 응답")) &&
    allFive.warnings.some((warning) => warning.includes("극단 응답")) &&
    allFive.warnings.some((warning) => warning.includes("응답 신뢰도")),
  "모두 5번: 반복/극단/신뢰도 경고가 포함되어야 합니다."
);

const allThree = runCase("모두 3번", buildAnswers(() => 3), 300);
assertCase(allThree.responseReliabilityScore < 40, "모두 3번: 응답 신뢰도는 낮아야 합니다.");
assertCase(
  allThree.interpretationValidity === "해석 부적합" ||
    allThree.interpretationValidity === "해석 신뢰도 낮음",
  "모두 3번: 해석 부적합 또는 해석 신뢰도 낮음이어야 합니다."
);
assertCase(
  allThree.warnings.some((warning) => warning.includes("중립 응답")) &&
    allThree.warnings.some((warning) => warning.includes("동일한 응답")),
  "모두 3번: 중립 응답과 동일 응답 경고가 포함되어야 합니다."
);

const varied = runCase(
  "정상 변산 응답",
  buildAnswers((question, index) => {
    if (question.reverseScored) return index % 4 === 0 ? 1 : 2;
    return index % 4 === 0 ? 5 : 4;
  }),
  420
);
assertCase(varied.responseReliabilityScore > 70, "정상 변산 응답: 응답 신뢰도는 70점 초과여야 합니다.");
assertCase(varied.interpretationValidity !== "해석 부적합", "정상 변산 응답: 해석 가능해야 합니다.");

console.log("채점 케이스 검증 완료");
