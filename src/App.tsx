import { useEffect, useState } from "react";
import type { TestModeId, TestResult, TestSession } from "./types";
import HistoryScreen from "./components/HistoryScreen";
import InstructionScreen from "./components/InstructionScreen";
import ModeSelectScreen from "./components/ModeSelectScreen";
import ReadyScreen from "./components/ReadyScreen";
import ResultScreen from "./components/ResultScreen";
import StartScreen from "./components/StartScreen";
import TestScreen from "./components/TestScreen";
import { calculateResult } from "./utils/scoring";
import { clearSession, loadSession, saveResult, saveSession } from "./utils/storage";
import { getModeById, getQuestionsByIds, selectQuestionsForMode } from "./utils/questionSelector";

type Screen = "start" | "mode" | "instruction" | "ready" | "test" | "result" | "history";

export default function App() {
  const [screen, setScreen] = useState<Screen>("start");
  const [selectedModeId, setSelectedModeId] = useState<TestModeId>("quick");
  const [session, setSession] = useState<TestSession | null>(null);
  const [result, setResult] = useState<TestResult | null>(null);

  useEffect(() => {
    const restored = loadSession();
    if (restored && !restored.submitted) {
      setSelectedModeId(restored.modeId);
      setSession(restored);
      setScreen("test");
    }
  }, []);

  const selectedMode = getModeById(selectedModeId);

  const beginTest = () => {
    const selectedQuestions = selectQuestionsForMode(selectedModeId);
    const nextSession: TestSession = {
      modeId: selectedModeId,
      selectedQuestionIds: selectedQuestions.map((question) => question.id),
      answers: {},
      currentIndex: 0,
      startedAt: new Date().toISOString(),
      durationSeconds: selectedMode.minutes * 60,
      submitted: false,
    };
    saveSession(nextSession);
    setSession(nextSession);
    setScreen("test");
  };

  const submitTest = (targetSession: TestSession) => {
    const submittedAt = new Date().toISOString();
    const mode = getModeById(targetSession.modeId);
    const selectedQuestions = getQuestionsByIds(targetSession.selectedQuestionIds);
    const nextResult = calculateResult({
      questions: selectedQuestions,
      answers: targetSession.answers,
      startedAt: targetSession.startedAt,
      submittedAt,
      mode,
    });

    saveResult(nextResult);
    clearSession();
    setResult(nextResult);
    setSession(null);
    setScreen("result");
  };

  if (screen === "mode") {
    return (
      <ModeSelectScreen
        onSelect={(modeId) => {
          setSelectedModeId(modeId);
          setScreen("instruction");
        }}
        onBack={() => setScreen("start")}
      />
    );
  }

  if (screen === "instruction") {
    return <InstructionScreen onNext={() => setScreen("ready")} onBack={() => setScreen("mode")} />;
  }

  if (screen === "ready") {
    return <ReadyScreen mode={selectedMode} onStart={beginTest} onBack={() => setScreen("instruction")} />;
  }

  if (screen === "test" && session) {
    return (
      <TestScreen
        session={session}
        modeName={getModeById(session.modeId).name}
        onSessionChange={setSession}
        onSubmit={submitTest}
      />
    );
  }

  if (screen === "result" && result) {
    return <ResultScreen result={result} onHome={() => setScreen("start")} onHistory={() => setScreen("history")} />;
  }

  if (screen === "history") {
    return (
      <HistoryScreen
        onBack={() => setScreen("start")}
        onView={(historyResult) => {
          setResult(historyResult);
          setScreen("result");
        }}
      />
    );
  }

  return <StartScreen onStart={() => setScreen("mode")} onHistory={() => setScreen("history")} />;
}
