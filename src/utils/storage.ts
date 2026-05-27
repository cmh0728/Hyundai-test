import type { TestResult, TestSession } from "../types";

const SESSION_KEY = "hmat-practice-active-session";
const HISTORY_KEY = "hmat-practice-result-history";

const readJson = <T>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

export const loadSession = (): TestSession | null => readJson<TestSession | null>(SESSION_KEY, null);

export const saveSession = (session: TestSession): void => {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
};

export const clearSession = (): void => {
  localStorage.removeItem(SESSION_KEY);
};

export const loadHistory = (): TestResult[] => readJson<TestResult[]>(HISTORY_KEY, []);

export const saveResult = (result: TestResult): void => {
  const history = loadHistory();
  localStorage.setItem(HISTORY_KEY, JSON.stringify([result, ...history].slice(0, 30)));
};

export const deleteResult = (id: string): void => {
  localStorage.setItem(
    HISTORY_KEY,
    JSON.stringify(loadHistory().filter((result) => result.id !== id))
  );
};

export const clearHistory = (): void => {
  localStorage.removeItem(HISTORY_KEY);
};
