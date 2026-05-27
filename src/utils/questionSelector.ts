import { questions } from "../data/questions";
import type { Dimension, Question, TestMode, TestModeId } from "../types";

export const TEST_MODES: TestMode[] = [
  {
    id: "quick",
    name: "빠른 연습 모드",
    questionCount: 60,
    minutes: 20,
    purpose: "핵심 문항을 빠르게 풀며 응답 패턴을 점검",
  },
  {
    id: "real",
    name: "실전 연습 모드",
    questionCount: 120,
    minutes: 40,
    purpose: "실제 인성검사와 유사한 속도감으로 연습",
  },
  {
    id: "focused",
    name: "집중 분석 모드",
    questionCount: 100,
    minutes: 35,
    purpose: "일관성 문항을 더 많이 포함해 응답 흔들림 점검",
  },
  {
    id: "intense",
    name: "고강도 실전 모드",
    questionCount: 160,
    minutes: 50,
    purpose: "반복/역문항과 강한 시간 압박으로 실전 감각 강화",
  },
];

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

const shuffle = <T>(items: T[]): T[] => {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
};

const calculateQuotas = (count: number): Record<Dimension, number> => {
  const total = questions.length;
  const quotas = Object.fromEntries(
    dimensions.map((dimension) => {
      const dimensionCount = questions.filter((question) => question.dimension === dimension).length;
      return [dimension, Math.max(1, Math.floor((count * dimensionCount) / total))];
    })
  ) as Record<Dimension, number>;

  let current = Object.values(quotas).reduce((sum, value) => sum + value, 0);
  const ordered = shuffle(dimensions);
  let cursor = 0;
  while (current < count) {
    quotas[ordered[cursor % ordered.length]] += 1;
    current += 1;
    cursor += 1;
  }
  while (current > count) {
    const dimension = ordered[cursor % ordered.length];
    if (quotas[dimension] > 1) {
      quotas[dimension] -= 1;
      current -= 1;
    }
    cursor += 1;
  }
  return quotas;
};

export const getModeById = (modeId: TestModeId): TestMode =>
  TEST_MODES.find((mode) => mode.id === modeId) ?? TEST_MODES[0];

export const getQuestionsByIds = (ids: string[]): Question[] => {
  const map = new Map(questions.map((question) => [question.id, question]));
  return ids.map((id) => map.get(id)).filter((question): question is Question => Boolean(question));
};

export const selectQuestionsForMode = (modeId: TestModeId): Question[] => {
  const mode = getModeById(modeId);
  const quotas = calculateQuotas(mode.questionCount);
  const selected = new Map<string, Question>();
  const grouped = new Map<string, Question[]>();

  questions.forEach((question) => {
    if (!question.consistencyGroup) return;
    grouped.set(question.consistencyGroup, [...(grouped.get(question.consistencyGroup) ?? []), question]);
  });

  const pairTarget =
    modeId === "quick" ? 10 : modeId === "real" ? 24 : modeId === "focused" ? 34 : 48;

  const addQuestion = (question: Question, allowQuotaOverflow = false): boolean => {
    if (selected.has(question.id) || selected.size >= mode.questionCount) return false;
    if (!allowQuotaOverflow && quotas[question.dimension] <= 0) return false;
    selected.set(question.id, question);
    quotas[question.dimension] -= 1;
    return true;
  };

  let addedPairs = 0;
  shuffle(Array.from(grouped.values())).forEach((group) => {
    if (addedPairs >= pairTarget || selected.size + 2 > mode.questionCount) return;
    const pair = shuffle(group).slice(0, 2);
    const canFit = pair.every((question) => quotas[question.dimension] > 0);
    if (!canFit && modeId !== "intense") return;
    const before = selected.size;
    pair.forEach((question) => addQuestion(question, modeId === "intense"));
    if (selected.size - before >= 2) addedPairs += 1;
  });

  dimensions.forEach((dimension) => {
    shuffle(questions.filter((question) => question.dimension === dimension)).forEach((question) => {
      if (quotas[dimension] > 0) addQuestion(question);
    });
  });

  shuffle(questions).forEach((question) => {
    if (selected.size < mode.questionCount) addQuestion(question, true);
  });

  Array.from(selected.values()).forEach((question) => {
    if (!question.consistencyGroup) return;
    const sameGroup = Array.from(selected.values()).filter(
      (candidate) => candidate.consistencyGroup === question.consistencyGroup
    );
    if (sameGroup.length > 1) return;

    const partner = grouped
      .get(question.consistencyGroup)
      ?.find((candidate) => !selected.has(candidate.id));
    if (!partner) return;

    if (selected.size < mode.questionCount) {
      selected.set(partner.id, partner);
      return;
    }

    const replaceable = Array.from(selected.values()).find(
      (candidate) => !candidate.consistencyGroup && candidate.dimension === partner.dimension
    );
    if (replaceable) {
      selected.delete(replaceable.id);
      selected.set(partner.id, partner);
    }
  });

  return shuffle(Array.from(selected.values())).slice(0, mode.questionCount);
};
