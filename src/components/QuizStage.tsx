import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  HelpCircle,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  Sparkles,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  AnsweredRecord,
  ERA_SHORT_LABELS,
  GameMode,
  QuizPhase,
  QuizQuestion,
  Team,
} from '../types/quiz';

interface QuizStageProps {
  question: QuizQuestion;
  currentIndex: number;
  totalCount: number;
  phase: QuizPhase;
  mode: GameMode;
  timeLimitSec: number;
  timeLeft: number;
  isPaused: boolean;
  isMuted: boolean;
  selectedOption: number | null;
  soloScore: number;
  soloStreak: number;
  teams: Team[];
  activeTeamIndex: number;
  answeredHistory: AnsweredRecord[];
  onSelectOption: (idx: number) => void;
  onRevealWithoutSelection: () => void;
  onNextQuestion: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onAdjustTeamScore: (teamId: string, delta: number, countCorrect?: boolean) => void;
  onSetActiveTeam: (idx: number) => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export const QuizStage: React.FC<QuizStageProps> = ({
  question,
  currentIndex,
  totalCount,
  phase,
  mode,
  timeLimitSec,
  timeLeft,
  isPaused,
  isMuted,
  selectedOption,
  soloScore,
  soloStreak,
  teams,
  activeTeamIndex,
  answeredHistory,
  onSelectOption,
  onRevealWithoutSelection,
  onNextQuestion,
  onTogglePause,
  onToggleMute,
  onAdjustTeamScore,
  onSetActiveTeam,
}) => {
  const [showHint, setShowHint] = useState(false);
  const [eliminatedIndices, setEliminatedIndices] = useState<number[]>([]);
  const [projectionLarge, setProjectionLarge] = useState(false);

  // Reset per-question UI aids when question changes
  useEffect(() => {
    setShowHint(false);
    setEliminatedIndices([]);
  }, [question.id]);

  // Keyboard shortcuts for classroom flow
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (phase === 'PLAYING') {
        if (question.type === 'multiple') {
          const num = parseInt(e.key, 10);
          if (num >= 1 && num <= question.options.length) {
            const idx = num - 1;
            if (!eliminatedIndices.includes(idx)) {
              onSelectOption(idx);
            }
          }
        } else if (question.type === 'ox') {
          if (e.key === '1' || e.key.toLowerCase() === 'o') {
            onSelectOption(0);
          } else if (e.key === '2' || e.key.toLowerCase() === 'x') {
            onSelectOption(1);
          }
        }
        if (e.key.toLowerCase() === 'h') {
          setShowHint((prev) => !prev);
        }
      } else if (phase === 'REVEALED') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onNextQuestion();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, question, eliminatedIndices, onSelectOption, onNextQuestion]);

  const handleFiftyFifty = () => {
    if (phase !== 'PLAYING' || question.type !== 'multiple' || eliminatedIndices.length > 0) return;
    const wrongIndices = question.options
      .map((_, i) => i)
      .filter((i) => i !== question.correctIndex);
    // Deterministically pick 2 wrong options based on question ID hash so it's clean
    const shuffled = [...wrongIndices].sort((a, b) => ((a * 7 + currentIndex) % 5) - ((b * 7 + currentIndex) % 5));
    setEliminatedIndices(shuffled.slice(0, 2));
  };

  const progressPercent = useMemo(() => {
    return Math.round(((currentIndex + (phase === 'REVEALED' ? 1 : 0)) / totalCount) * 100);
  }, [currentIndex, totalCount, phase]);

  const timerPercent = timeLimitSec > 0 ? Math.max(0, (timeLeft / timeLimitSec) * 100) : 100;
  const isUrgent = timeLimitSec > 0 && timeLeft <= 5 && phase === 'PLAYING';

  const correctCountSoFar = answeredHistory.filter((r) => r.isCorrect).length;

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8 space-y-6">
      {/* Stage Utility Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DED8CE] pb-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#52525B] tabular-nums">
          <span className="font-mono-num font-bold text-[#18181B]">
            문항 {String(currentIndex + 1).padStart(2, '0')} / {String(totalCount).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-[#1E3A5F]">{ERA_SHORT_LABELS[question.era]}</span>
          <span aria-hidden="true">·</span>
          <span>{question.year}</span>
          <span aria-hidden="true">·</span>
          <span>{question.type === 'ox' ? 'O / X 퀴즈' : '4지선다'}</span>
          <span aria-hidden="true">·</span>
          <span>{question.difficulty}</span>
        </div>

        <div className="flex items-center gap-2">
          {timeLimitSec > 0 && (
            <button
              type="button"
              onClick={onTogglePause}
              disabled={phase !== 'PLAYING'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#EFECE6] disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              {isPaused ? (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  타이머 재개
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  일시정지
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setProjectionLarge((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#EFECE6] cursor-pointer whitespace-nowrap"
            title="교실 프로젝터용 글자 크기 전환"
          >
            {projectionLarge ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                기본 크기
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                화면 크게
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? '소리 켜기' : '음소거'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#EFECE6] cursor-pointer whitespace-nowrap"
          >
            {isMuted ? (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#52525B]" aria-hidden="true" />
                음소거
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#1E3A5F]" aria-hidden="true" />
                효과음 켜짐
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress & Timer Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-4">
        <div className="sm:col-span-8">
          <div className="flex items-center justify-between text-xs text-[#52525B] mb-1.5 tabular-nums">
            <span>진행률 {progressPercent}%</span>
            {mode === 'solo' ? (
              <span>
                현재 점수 <strong className="font-mono-num text-[#18181B]">{soloScore}점</strong> · 연속 정답{' '}
                <strong className="font-mono-num text-[#1E3A5F]">{soloStreak}콤보</strong> · 누적 정답{' '}
                <strong className="font-mono-num text-[#18181B]">{correctCountSoFar}</strong>
              </span>
            ) : (
              <span>
                현재 도전자: <strong className="text-[#1E3A5F]">{teams[activeTeamIndex]?.name}</strong>
              </span>
            )}
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E0D8]">
            <div
              className="h-full bg-[#1E3A5F] transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${progressPercent / 100})` }}
            />
          </div>
        </div>

        <div className="sm:col-span-4 flex items-center justify-end gap-3">
          {timeLimitSec > 0 ? (
            <div className="flex w-full sm:w-auto items-center gap-3">
              <div className="flex-1 sm:w-32 h-2 overflow-hidden rounded-full bg-[#E5E0D8]">
                <div
                  className={`h-full transition-transform duration-200 origin-left ${
                    isUrgent ? 'bg-[#B91C1C]' : 'bg-[#1E3A5F]'
                  }`}
                  style={{ transform: `scaleX(${timerPercent / 100})` }}
                />
              </div>
              <span
                className={`font-mono-num text-base font-bold whitespace-nowrap ${
                  isUrgent ? 'text-[#B91C1C]' : 'text-[#18181B]'
                }`}
              >
                {isPaused ? '일시정지' : `${timeLeft}초`}
              </span>
            </div>
          ) : (
            <span className="font-mono-num text-xs font-medium text-[#52525B]">제한 시간 없음</span>
          )}
        </div>
      </div>

      {/* Team Scoreboard Strip (Team Mode) */}
      {mode === 'team' && (
        <div
          aria-label="모둠 점수판"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {teams.map((team, idx) => {
            const isCurrentTurn = idx === activeTeamIndex;
            return (
              <div
                key={team.id}
                className={`rounded-xl border p-4 transition-colors duration-150 ${
                  isCurrentTurn
                    ? 'border-[#1E3A5F] bg-white'
                    : 'border-[#DED8CE] bg-[#EFECE6]/55'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSetActiveTeam(idx)}
                    className="text-left text-sm font-bold text-[#18181B] truncate cursor-pointer hover:text-[#1E3A5F]"
                    title="클릭하여 현재 도전 모둠으로 지정"
                  >
                    {team.name}
                  </button>
                  {isCurrentTurn && (
                    <span className="text-[11px] font-semibold text-[#1E3A5F] whitespace-nowrap shrink-0">
                      도전 중
                    </span>
                  )}
                </div>

                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="font-mono-num text-2xl font-bold text-[#18181B]">
                    {team.score}
                    <span className="ml-0.5 text-xs font-normal text-[#52525B]">점</span>
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onAdjustTeamScore(team.id, -50, false)}
                      aria-label={`${team.name} 50점 감점`}
                      className="inline-flex h-7 items-center gap-0.5 rounded border border-[#DED8CE] bg-white px-2 text-xs font-semibold text-[#52525B] hover:text-[#B91C1C] cursor-pointer"
                    >
                      <Minus className="h-3 w-3" aria-hidden="true" />
                      50
                    </button>
                    <button
                      type="button"
                      onClick={() => onAdjustTeamScore(team.id, 100, true)}
                      aria-label={`${team.name} 100점 추가`}
                      className="inline-flex h-7 items-center gap-0.5 rounded bg-[#1E3A5F] px-2 text-xs font-semibold text-white hover:bg-[#162C49] cursor-pointer"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      100
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Main Question Stage */}
      <div className="rounded-xl border border-[#DED8CE] bg-white p-6 sm:p-8 lg:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="text-xs font-medium text-[#52525B]">
            핵심 단서 연도: <span className="font-mono-num font-semibold text-[#18181B]">{question.year}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#EFECE6] cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#1E3A5F]" aria-hidden="true" />
              {showHint ? '힌트 닫기' : '힌트 보기 (H)'}
            </button>

            {question.type === 'multiple' && phase === 'PLAYING' && (
              <button
                type="button"
                onClick={handleFiftyFifty}
                disabled={eliminatedIndices.length > 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-1.5 text-xs font-semibold text-[#18181B] hover:bg-[#EFECE6] disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#1E3A5F]" aria-hidden="true" />
                50:50 찬스
              </button>
            )}

            {phase === 'PLAYING' && mode === 'team' && (
              <button
                type="button"
                onClick={onRevealWithoutSelection}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-1.5 text-xs font-semibold text-[#52525B] hover:text-[#18181B] cursor-pointer whitespace-nowrap"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                정답 바로 공개
              </button>
            )}
          </div>
        </div>

        {/* Question Prompt */}
        <h2
          className={`font-display font-bold leading-snug text-[#18181B] text-balance ${
            projectionLarge ? 'text-2xl sm:text-3xl lg:text-[34px]' : 'text-xl sm:text-2xl lg:text-[26px]'
          }`}
        >
          {question.prompt}
        </h2>

        {/* Optional Hint Box */}
        {showHint && (
          <div className="mt-5 rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-4 py-3 text-sm text-[#18181B]">
            <span className="font-semibold text-[#1E3A5F] mr-2">시대 힌트</span>
            {question.hint}
          </div>
        )}

        {/* Answer Options Grid */}
        <div
          className={`mt-7 grid gap-3.5 ${
            question.type === 'ox' ? 'grid-cols-2' : 'grid-cols-1 md:grid-cols-2'
          }`}
        >
          {question.options.map((opt, idx) => {
            const isEliminated = eliminatedIndices.includes(idx);
            const isSelected = selectedOption === idx;
            const isCorrectOption = idx === question.correctIndex;
            const isRevealed = phase === 'REVEALED';

            let containerClass =
              'border-[#DED8CE] bg-[#F8F7F4] text-[#18181B] hover:border-[#1E3A5F] hover:bg-white';
            let statusBadge: React.ReactNode = null;

            if (isEliminated) {
              containerClass = 'border-[#EFECE6] bg-[#F8F7F4]/50 text-[#52525B]/40 line-through opacity-50 cursor-not-allowed';
            } else if (isRevealed) {
              if (isCorrectOption) {
                containerClass = 'border-[#047857] bg-[#047857]/8 text-[#18181B]';
                statusBadge = (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#047857] whitespace-nowrap shrink-0">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    정답
                  </span>
                );
              } else if (isSelected && !isCorrectOption) {
                containerClass = 'border-[#B91C1C] bg-[#B91C1C]/8 text-[#18181B]';
                statusBadge = (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B91C1C] whitespace-nowrap shrink-0">
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    오답
                  </span>
                );
              } else {
                containerClass = 'border-[#EFECE6] bg-[#F8F7F4]/60 text-[#52525B]';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={phase !== 'PLAYING' || isEliminated}
                onClick={() => onSelectOption(idx)}
                className={`group flex items-center justify-between gap-4 rounded-xl border px-5 py-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] ${
                  phase === 'PLAYING' && !isEliminated ? 'cursor-pointer' : 'cursor-default'
                } ${containerClass}`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span
                    className={`font-mono-num flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-sm font-bold ${
                      isRevealed && isCorrectOption
                        ? 'border-[#047857] bg-[#047857] text-white'
                        : isRevealed && isSelected && !isCorrectOption
                          ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                          : 'border-[#DED8CE] bg-white text-[#18181B]'
                    }`}
                  >
                    {question.type === 'ox' ? opt : OPTION_LABELS[idx]}
                  </span>
                  <span
                    className={`font-semibold leading-snug ${
                      projectionLarge ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
                    }`}
                  >
                    {question.type === 'ox' ? (opt === 'O' ? '그렇다 (O)' : '아니다 (X)') : opt}
                  </span>
                </div>
                {statusBadge}
              </button>
            );
          })}
        </div>

        {/* Historical Explanation & Next Button on Reveal */}
        {phase === 'REVEALED' && (
          <div className="mt-8 border-t border-[#DED8CE] pt-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center gap-2">
                {selectedOption === question.correctIndex ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-[#047857]" aria-hidden="true" />
                    <span className="text-base font-bold text-[#047857]">
                      정답입니다!
                    </span>
                  </>
                ) : selectedOption === null ? (
                  <>
                    <Eye className="h-5 w-5 text-[#1E3A5F]" aria-hidden="true" />
                    <span className="text-base font-bold text-[#1E3A5F]">
                      정답이 공개되었습니다 (정답: {question.options[question.correctIndex]})
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-[#B91C1C]" aria-hidden="true" />
                    <span className="text-base font-bold text-[#B91C1C]">
                      아쉽습니다! 정답은 “{question.options[question.correctIndex]}”입니다.
                    </span>
                  </>
                )}
              </div>

              <span className="text-xs font-medium text-[#52525B]">
                관련 사료: {question.historicalSource}
              </span>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-[#18181B] bg-[#F8F7F4] rounded-lg border border-[#DED8CE] p-4">
              {question.explanation}
            </p>

            {mode === 'team' && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#EFECE6]/70 px-4 py-3 text-xs text-[#52525B]">
                <span>
                  정답을 맞힌 모둠이 있다면 위 점수판의 <strong>+100</strong> 버튼을 누르거나 아래에서 바로 점수를 부여하세요.
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {teams.map((team) => (
                    <button
                      key={team.id}
                      type="button"
                      onClick={() => onAdjustTeamScore(team.id, 100, true)}
                      className="rounded-md border border-[#DED8CE] bg-white px-2.5 py-1 text-xs font-semibold text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {team.name} +100
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <span className="hidden sm:inline text-xs text-[#52525B]">
                단축키: Enter 또는 Space 키를 눌러 다음으로 이동
              </span>
              <button
                type="button"
                onClick={onNextQuestion}
                className="ml-auto inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#162C49] cursor-pointer whitespace-nowrap"
              >
                {currentIndex + 1 >= totalCount ? '최종 결과 보기' : '다음 문제'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
