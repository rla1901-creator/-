import React, { useState } from 'react';
import { Award, CheckCircle2, RotateCcw, Save, SlidersHorizontal, XCircle } from 'lucide-react';
import {
  AnsweredRecord,
  ERA_LABELS,
  ERA_SHORT_LABELS,
  EraFilter,
  EraId,
  GameMode,
  Team,
} from '../types/quiz';

interface ResultSummaryProps {
  mode: GameMode;
  eraFilter: EraFilter;
  soloScore: number;
  maxStreak: number;
  teams: Team[];
  answeredHistory: AnsweredRecord[];
  onSaveToHallOfFame: (winnerLabel: string) => void;
  onPlayAgain: () => void;
  onBackToSetup: () => void;
}

export const ResultSummary: React.FC<ResultSummaryProps> = ({
  mode,
  eraFilter,
  soloScore,
  maxStreak,
  teams,
  answeredHistory,
  onSaveToHallOfFame,
  onPlayAgain,
  onBackToSetup,
}) => {
  const [saved, setSaved] = useState(false);
  const [playerName, setPlayerName] = useState('체육사 탐험가');

  const totalCount = answeredHistory.length;
  const correctCount = answeredHistory.filter((r) => r.isCorrect).length;
  const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);
  const topTeam = sortedTeams[0];

  const eraBreakdown = (['joseon', 'enlightenment', 'colonial', 'modern'] as EraId[])
    .map((era) => {
      const items = answeredHistory.filter((r) => r.question.era === era);
      const ok = items.filter((r) => r.isCorrect).length;
      return { era, total: items.length, correct: ok };
    })
    .filter((b) => b.total > 0);

  const missedItems = answeredHistory.filter((r) => !r.isCorrect);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (saved) return;
    const label =
      mode === 'team'
        ? `${topTeam?.name ?? '우승 모둠'} (모둠 대항전)`
        : playerName.trim() || '개인 도전자';
    onSaveToHallOfFame(label);
    setSaved(true);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* Top Podium Card */}
      <section className="rounded-xl border border-[#DED8CE] bg-white p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 border-b border-[#DED8CE] pb-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#1E3A5F]">
              퀴즈쇼 종료 · {eraFilter === 'all' ? '전체 시대' : ERA_LABELS[eraFilter]}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] text-balance">
              {mode === 'team'
                ? `${topTeam?.name ?? '모둠'}이 가장 높은 점수를 기록했습니다`
                : `총 ${totalCount}문항 중 ${correctCount}문항을 맞혔습니다`}
            </h1>
            <p className="text-sm text-[#52525B] tabular-nums">
              전체 정답률 {accuracy}% · 진행 문항 {totalCount}개
              {mode === 'solo' && ` · 최고 연속 정답 ${maxStreak}콤보`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#162C49] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              같은 설정으로 다시 풀기
            </button>
            <button
              type="button"
              onClick={onBackToSetup}
              className="inline-flex items-center gap-2 rounded-lg border border-[#DED8CE] bg-white px-4 py-2.5 text-sm font-semibold text-[#18181B] hover:bg-[#EFECE6] cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              설정으로 돌아가기
            </button>
          </div>
        </div>

        {/* Score Summary Grid */}
        {mode === 'team' ? (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sortedTeams.map((team, idx) => (
              <div
                key={team.id}
                className={`rounded-xl border p-5 ${
                  idx === 0
                    ? 'border-[#1E3A5F] bg-[#1E3A5F]/5'
                    : 'border-[#DED8CE] bg-[#F8F7F4]'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#52525B]">
                  <span className="font-mono-num">{idx + 1}위</span>
                  {idx === 0 && (
                    <span className="inline-flex items-center gap-1 text-[#1E3A5F]">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      우승
                    </span>
                  )}
                </div>
                <p className="mt-2 font-display text-lg font-bold text-[#18181B]">{team.name}</p>
                <p className="mt-1 font-mono-num text-2xl font-bold text-[#18181B]">
                  {team.score}
                  <span className="ml-1 text-xs font-normal text-[#52525B]">점</span>
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-[#DED8CE] bg-[#F8F7F4] p-5">
              <p className="text-xs font-medium text-[#52525B]">최종 점수</p>
              <p className="mt-1 font-mono-num text-3xl font-bold text-[#1E3A5F]">{soloScore}점</p>
            </div>
            <div className="rounded-xl border border-[#DED8CE] bg-[#F8F7F4] p-5">
              <p className="text-xs font-medium text-[#52525B]">정답률</p>
              <p className="mt-1 font-mono-num text-3xl font-bold text-[#18181B]">{accuracy}%</p>
            </div>
            <div className="rounded-xl border border-[#DED8CE] bg-[#F8F7F4] p-5">
              <p className="text-xs font-medium text-[#52525B]">최고 연속 정답</p>
              <p className="mt-1 font-mono-num text-3xl font-bold text-[#18181B]">{maxStreak}콤보</p>
            </div>
          </div>
        )}

        {/* Save to Hall of Fame */}
        <form
          onSubmit={handleSave}
          className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#DED8CE] pt-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <span className="text-sm font-semibold text-[#18181B]">명예의 전당에 기록 남기기</span>
            {mode === 'solo' && (
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={20}
                placeholder="이름 또는 학번·반 입력"
                className="rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-1.5 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:bg-white focus:outline-none"
              />
            )}
          </div>
          <button
            type="submit"
            disabled={saved}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#1E3A5F] bg-white px-4 py-2 text-xs font-semibold text-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white disabled:border-[#047857] disabled:bg-[#047857]/10 disabled:text-[#047857] transition-colors cursor-pointer whitespace-nowrap"
          >
            {saved ? (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                기록 저장 완료
              </>
            ) : (
              <>
                <Save className="h-4 w-4" aria-hidden="true" />
                결과 저장하기
              </>
            )}
          </button>
        </form>
      </section>

      {/* Era Accuracy Breakdown + Missed Questions Review */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-4 rounded-xl border border-[#DED8CE] bg-white p-6">
          <h2 className="font-display text-lg font-bold text-[#18181B]">시대별 성취도</h2>
          <div className="mt-4 divide-y divide-[#EFECE6]">
            {eraBreakdown.map((item) => {
              const pct = Math.round((item.correct / item.total) * 100);
              return (
                <div key={item.era} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#18181B]">{ERA_SHORT_LABELS[item.era]}</span>
                    <span className="font-mono-num text-xs text-[#52525B]">
                      {item.correct}/{item.total} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E0D8]">
                    <div
                      className="h-full bg-[#1E3A5F]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-8 rounded-xl border border-[#DED8CE] bg-white p-6">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="font-display text-lg font-bold text-[#18181B]">
              {missedItems.length > 0 ? '오답 다시 보기 (수업 복습)' : '모든 문항 복습 완료'}
            </h2>
            <span className="font-mono-num text-xs text-[#52525B]">
              오답 {missedItems.length}건
            </span>
          </div>

          {missedItems.length === 0 ? (
            <div className="rounded-lg border border-[#DED8CE] bg-[#F8F7F4] p-6 text-center">
              <CheckCircle2 className="mx-auto h-7 w-7 text-[#047857]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-[#18181B]">
                모든 문제를 완벽하게 해결했습니다!
              </p>
              <p className="mt-1 text-xs text-[#52525B]">
                연표 탐험이나 문제 은행에서 더 많은 심화 문항을 살펴볼 수 있습니다.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#DED8CE]">
              {missedItems.map((record, i) => (
                <div key={record.question.id + i} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-[#52525B]">
                    <span>{ERA_SHORT_LABELS[record.question.era]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-num">{record.question.year}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#18181B] leading-snug">
                    {record.question.prompt}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#047857]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      정답: {record.question.options[record.question.correctIndex]}
                    </span>
                    {record.selectedIndex !== null && (
                      <span className="inline-flex items-center gap-1 text-[#B91C1C]">
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        선택: {record.question.options[record.selectedIndex]}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-[#52525B]">{record.question.explanation}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
