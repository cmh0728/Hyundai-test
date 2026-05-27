export type Dimension =
  | "safety_quality"
  | "integrity"
  | "responsibility"
  | "collaboration"
  | "data_driven"
  | "tenacity"
  | "agility"
  | "stress_management"
  | "social_norms"
  | "anti_social_risk"
  | "impression_management";

export type Question = {
  id: string;
  text: string;
  dimension: Dimension;
  reverseScored: boolean;
  consistencyGroup?: string;
  consistencyDirection?: "positive" | "negative";
  socialDesirability?: boolean;
  criticalRisk?: boolean;
};

export type TestModeId = "quick" | "real" | "focused" | "intense";

export type TestMode = {
  id: TestModeId;
  name: string;
  questionCount: number;
  minutes: number;
  purpose: string;
};

export type Answers = Record<string, number>;

export type TestSession = {
  modeId: TestModeId;
  selectedQuestionIds: string[];
  answers: Answers;
  currentIndex: number;
  startedAt: string;
  durationSeconds: number;
  submitted: boolean;
};

export type InconsistentGroup = {
  groupId: string;
  questions: {
    id: string;
    text: string;
    answer: number;
    adjustedScore: number;
  }[];
  severity: "약함" | "중간" | "강함";
  explanation: string;
};

export type TestResult = {
  id: string;
  mode: string;
  startedAt: string;
  submittedAt: string;
  totalQuestions: number;
  answeredCount: number;
  unansweredCount: number;
  completionSeconds: number;
  dimensionScores: Record<string, number>;
  consistencyScore: number;
  responseReliabilityScore: number;
  interpretationValidity: "해석 가능" | "주의 필요" | "해석 신뢰도 낮음" | "해석 부적합";
  antiSocialRiskScore: number;
  socialNormRiskScore: number;
  impressionManagementScore: number;
  extremeResponseRatio: number;
  neutralResponseRatio: number;
  sameAnswerStreakMax: number;
  averageSecondsPerQuestion: number;
  riskLevel: "낮음" | "보통" | "주의" | "높음";
  warnings: string[];
  profilePatternNote?: string[];
  inconsistentGroups: InconsistentGroup[];
  feedback: string[];
  engineeringFitSummary: string[];
};
