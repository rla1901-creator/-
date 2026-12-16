import React, { useCallback, useEffect, useState } from 'react';
import { DEFAULT_QUESTIONS } from './data/questions';
import { TopBar } from './components/TopBar';
import { SetupLobby } from './components/SetupLobby';
import { QuizStage } from './components/QuizStage';
import { ResultSummary } from './components/ResultSummary';
import { TimelineExplorer } from './components/TimelineExplorer';
import { QuestionBank } from './components/QuestionBank';
import { HallOfFame } from './components/HallOfFame';
import {
  AnsweredRecord,
  AppSection,
  EraFilter,
  GameMode,
  HallOfFameEntry,
  QuizPhase,
  QuizQuestion,
  Team,
} from './types/quiz';
import {
  playClickSound,
  playCorrectSound,
  playFanfareSound,
  playTickSound,
  playWrongSound,
} from './utils/sound';

const STORAGE_QUESTIONS_KEY = 'ksh_quiz_questions_v1';
const STORAGE_HALL_KEY = 'ksh_quiz_hall_v1';

const DEFAULT_TEAMS: Team[] = [
  { id: 'team-1', name: '백호팀', score: 0, correctCount: 0 },
  { id: 'team-2', name: '청룡팀', score: 0, correctCount: 0 },
  { id: 'team-3', name: '주작팀', score: 0, correctCount: 0 },
  { id: 'team-4', name: '현무팀', score: 0, correctCount: 0 },
];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('quiz');

  // Persistent question bank
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_QUESTIONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_QUESTIONS;
  });

  // Persistent Hall of Fame
  const [hallEntries, setHallEntries] = useState<HallOfFameEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HALL_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_QUESTIONS_KEY, JSON.stringify(questions));
    } catch {
      // ignore
    }
  }, [questions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HALL_KEY, JSON.stringify(hallEntries));
    } catch {
      // ignore
    }
  }, [hallEntries]);

  // Quiz Configuration State
  const [mode, setMode] = useState<GameMode>('team');
  const [eraFilter, setEraFilter] = useState<EraFilter>('all');
  const [questionLimit, setQuestionLimit] = useState<number>(10);
  const [timeLimitSec, setTimeLimitSec] = useState<number>(30);
  const [teamCount, setTeamCount] = useState<number>(2);
  const [teamRoster, setTeamRoster] = useState<Team[]>(DEFAULT_TEAMS);

  // Active Quiz Session State
  const [quizPhase, setQuizPhase] = useState<QuizPhase>('SETUP');
  const [deck, setDeck] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const [soloScore, setSoloScore] = useState(0);
  const [soloStreak, setSoloStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [activeTeams, setActiveTeams] = useState<Team[]>(DEFAULT_TEAMS.slice(0, 2));
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);
  const [answeredHistory, setAnsweredHistory] = useState<AnsweredRecord[]>([]);

  const startQuiz = useCallback(
    (overrideEra?: EraFilter) => {
      const targetEra = overrideEra ?? eraFilter;
      if (overrideEra !== undefined) {
        setEraFilter(overrideEra);
      }

      const pool = questions.filter(
        (q) => q.enabled !== false && (targetEra === 'all' || q.era === targetEra),
      );
      if (pool.length === 0) return;

      const shuffled = shuffleArray(pool);
      const count = questionLimit === 0 ? shuffled.length : Math.min(questionLimit, shuffled.length);
      const selectedDeck = shuffled.slice(0, count);

      setDeck(selectedDeck);
      setCurrentIndex(0);
      setSelectedOption(null);
      setTimeLeft(timeLimitSec);
      setIsPaused(false);
      setSoloScore(0);
      setSoloStreak(0);
      setMaxStreak(0);
      setActiveTeams(
        teamRoster.slice(0, teamCount).map((t) => ({
          ...t,
          name: t.name.trim() || '모둠',
          score: 0,
          correctCount: 0,
        })),
      );
      setActiveTeamIndex(0);
      setAnsweredHistory([]);
      setQuizPhase('PLAYING');
      setActiveSection('quiz');
      playClickSound(isMuted);
    },
    [eraFilter, questions, questionLimit, timeLimitSec, teamRoster, teamCount, isMuted],
  );

  const handleTimeExpire = useCallback(() => {
    const currentQ = deck[currentIndex];
    if (!currentQ) return;

    playWrongSound(isMuted);
    setSelectedOption(null);
    setSoloStreak(0);
    setAnsweredHistory((prev) => [
      ...prev,
      {
        question: currentQ,
        selectedIndex: null,
        isCorrect: false,
        usedHint: false,
        usedFiftyFifty: false,
      },
    ]);
    setQuizPhase('REVEALED');
  }, [deck, currentIndex, isMuted]);

  // Countdown timer
  useEffect(() => {
    if (
      activeSection !== 'quiz' ||
      quizPhase !== 'PLAYING' ||
      timeLimitSec === 0 ||
      isPaused
    ) {
      return;
    }

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          return 0;
        }
        if (prev <= 6) {
          playTickSound(isMuted);
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [activeSection, quizPhase, timeLimitSec, isPaused, isMuted]);

  // Trigger expiration when timer hits 0
  useEffect(() => {
    if (
      activeSection === 'quiz' &&
      quizPhase === 'PLAYING' &&
      timeLimitSec > 0 &&
      timeLeft === 0
    ) {
      handleTimeExpire();
    }
  }, [activeSection, quizPhase, timeLimitSec, timeLeft, handleTimeExpire]);

  const handleSelectOption = (idx: number) => {
    if (quizPhase !== 'PLAYING') return;
    const currentQ = deck[currentIndex];
    if (!currentQ) return;

    const isCorrect = idx === currentQ.correctIndex;
    setSelectedOption(idx);
    setQuizPhase('REVEALED');

    if (isCorrect) {
      playCorrectSound(isMuted);
      if (mode === 'solo') {
        const nextStreak = soloStreak + 1;
        const basePoints = currentQ.difficulty === '심화' ? 150 : 100;
        const streakBonus = (nextStreak - 1) * 20;
        setSoloScore((s) => s + basePoints + streakBonus);
        setSoloStreak(nextStreak);
        setMaxStreak((m) => Math.max(m, nextStreak));
      } else {
        // Auto-award current active team +100 when teacher clicks the option directly
        const targetTeam = activeTeams[activeTeamIndex];
        if (targetTeam) {
          setActiveTeams((prev) =>
            prev.map((t) =>
              t.id === targetTeam.id
                ? { ...t, score: t.score + 100, correctCount: t.correctCount + 1 }
                : t,
            ),
          );
        }
      }
    } else {
      playWrongSound(isMuted);
      if (mode === 'solo') {
        setSoloStreak(0);
      }
    }

    setAnsweredHistory((prev) => [
      ...prev,
      {
        question: currentQ,
        selectedIndex: idx,
        isCorrect,
        awardedToTeamId: isCorrect && mode === 'team' ? activeTeams[activeTeamIndex]?.id : null,
        usedHint: false,
        usedFiftyFifty: false,
      },
    ]);
  };

  const handleRevealWithoutSelection = () => {
    if (quizPhase !== 'PLAYING') return;
    const currentQ = deck[currentIndex];
    if (!currentQ) return;

    playClickSound(isMuted);
    setSelectedOption(null);
    setQuizPhase('REVEALED');
    setAnsweredHistory((prev) => [
      ...prev,
      {
        question: currentQ,
        selectedIndex: null,
        isCorrect: false,
        usedHint: false,
        usedFiftyFifty: false,
      },
    ]);
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 >= deck.length) {
      setQuizPhase('SUMMARY');
      playFanfareSound(isMuted);
      return;
    }

    playClickSound(isMuted);
    setCurrentIndex((i) => i + 1);
    setSelectedOption(null);
    setTimeLeft(timeLimitSec);
    setIsPaused(false);
    if (mode === 'team' && activeTeams.length > 0) {
      setActiveTeamIndex((idx) => (idx + 1) % activeTeams.length);
    }
    setQuizPhase('PLAYING');
  };

  const handleAdjustTeamScore = (teamId: string, delta: number, countCorrect = false) => {
    playClickSound(isMuted);
    setActiveTeams((prev) =>
      prev.map((t) =>
        t.id === teamId
          ? {
              ...t,
              score: Math.max(0, t.score + delta),
              correctCount: countCorrect ? t.correctCount + 1 : t.correctCount,
            }
          : t,
      ),
    );
  };

  const handleSaveToHall = (winnerLabel: string) => {
    const totalCount = answeredHistory.length;
    const correctCount = answeredHistory.filter((r) => r.isCorrect).length;
    const accuracyPercent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    const topTeamScore =
      mode === 'team'
        ? Math.max(...activeTeams.map((t) => t.score), 0)
        : soloScore;

    const entry: HallOfFameEntry = {
      id: `hall-${Date.now()}`,
      dateIso: new Date().toISOString(),
      mode,
      eraFilter,
      totalQuestions: totalCount,
      winnerLabel,
      score: topTeamScore,
      accuracyPercent,
      teamBreakdown:
        mode === 'team'
          ? activeTeams.map((t) => ({ name: t.name, score: t.score }))
          : undefined,
    };

    setHallEntries((prev) => [entry, ...prev]);
  };

  const handleTopBarPrimaryAction = () => {
    if (activeSection === 'quiz' && (quizPhase === 'PLAYING' || quizPhase === 'REVEALED')) {
      setQuizPhase('SETUP');
      return;
    }
    startQuiz();
  };

  const currentQuestion = deck[currentIndex];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#18181B]">
      <TopBar
        activeSection={activeSection}
        quizPhase={quizPhase}
        onNavigate={(sec) => {
          setActiveSection(sec);
          if (sec === 'quiz' && quizPhase === 'SUMMARY') {
            setQuizPhase('SETUP');
          }
        }}
        onPrimaryAction={handleTopBarPrimaryAction}
      />

      <main className="flex-1">
        {activeSection === 'quiz' && quizPhase === 'SETUP' && (
          <SetupLobby
            questions={questions}
            mode={mode}
            eraFilter={eraFilter}
            questionLimit={questionLimit}
            timeLimitSec={timeLimitSec}
            teams={teamRoster}
            teamCount={teamCount}
            onChangeMode={setMode}
            onChangeEraFilter={setEraFilter}
            onChangeQuestionLimit={setQuestionLimit}
            onChangeTimeLimit={setTimeLimitSec}
            onChangeTeamCount={setTeamCount}
            onUpdateTeamName={(teamId, name) =>
              setTeamRoster((prev) =>
                prev.map((t) => (t.id === teamId ? { ...t, name } : t)),
              )
            }
            onStartQuiz={() => startQuiz()}
            onOpenTimeline={() => setActiveSection('timeline')}
          />
        )}

        {activeSection === 'quiz' &&
          (quizPhase === 'PLAYING' || quizPhase === 'REVEALED') &&
          currentQuestion && (
            <QuizStage
              question={currentQuestion}
              currentIndex={currentIndex}
              totalCount={deck.length}
              phase={quizPhase}
              mode={mode}
              timeLimitSec={timeLimitSec}
              timeLeft={timeLeft}
              isPaused={isPaused}
              isMuted={isMuted}
              selectedOption={selectedOption}
              soloScore={soloScore}
              soloStreak={soloStreak}
              teams={activeTeams}
              activeTeamIndex={activeTeamIndex}
              answeredHistory={answeredHistory}
              onSelectOption={handleSelectOption}
              onRevealWithoutSelection={handleRevealWithoutSelection}
              onNextQuestion={handleNextQuestion}
              onTogglePause={() => setIsPaused((p) => !p)}
              onToggleMute={() => setIsMuted((m) => !m)}
              onAdjustTeamScore={handleAdjustTeamScore}
              onSetActiveTeam={setActiveTeamIndex}
            />
          )}

        {activeSection === 'quiz' && quizPhase === 'SUMMARY' && (
          <ResultSummary
            mode={mode}
            eraFilter={eraFilter}
            soloScore={soloScore}
            maxStreak={maxStreak}
            teams={activeTeams}
            answeredHistory={answeredHistory}
            onSaveToHallOfFame={handleSaveToHall}
            onPlayAgain={() => startQuiz()}
            onBackToSetup={() => setQuizPhase('SETUP')}
          />
        )}

        {activeSection === 'timeline' && (
          <TimelineExplorer
            onStartEraQuiz={(era) => {
              startQuiz(era);
            }}
          />
        )}

        {activeSection === 'bank' && (
          <QuestionBank
            questions={questions}
            onAddQuestion={(q) => setQuestions((prev) => [q, ...prev])}
            onToggleQuestion={(id) =>
              setQuestions((prev) =>
                prev.map((q) => (q.id === id ? { ...q, enabled: q.enabled === false } : q)),
              )
            }
            onDeleteQuestion={(id) =>
              setQuestions((prev) => prev.filter((q) => q.id !== id))
            }
            onResetDefaults={() => setQuestions(DEFAULT_QUESTIONS)}
          />
        )}

        {activeSection === 'hall' && (
          <HallOfFame
            entries={hallEntries}
            onDeleteEntry={(id) =>
              setHallEntries((prev) => prev.filter((entry) => entry.id !== id))
            }
            onClearAll={() => setHallEntries([])}
            onStartQuiz={() => {
              setActiveSection('quiz');
              setQuizPhase('SETUP');
            }}
          />
        )}
      </main>

      <footer className="border-t border-[#DED8CE] bg-[#F8F7F4] py-5">
        <div className="mx-auto flex max-w-[1200px] flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6 text-xs text-[#52525B]">
          <span>한국 체육사 수업용 퀴즈쇼 아카이브 · 조선시대~근대 스포츠사</span>
          <span>단축키: 숫자 1–4(보기 선택) · H(힌트) · Enter/Space(다음 문제)</span>
        </div>
      </footer>
    </div>
  );
}
