import React from 'react';
import { Award, Trash2 } from 'lucide-react';
import { ERA_LABELS, HallOfFameEntry } from '../types/quiz';

interface HallOfFameProps {
  entries: HallOfFameEntry[];
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
  onStartQuiz: () => void;
}

export const HallOfFame: React.FC<HallOfFameProps> = ({
  entries,
  onDeleteEntry,
  onClearAll,
  onStartQuiz,
}) => {
  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DED8CE] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#1E3A5F]">수업 기록 보관소</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B]">명예의 전당</h1>
          <p className="text-sm text-[#52525B]">
            학급 모둠 대항전 우승 기록과 개인 도전 성적이 브라우저에 자동 저장됩니다.
          </p>
        </div>

        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#52525B] hover:text-[#B91C1C] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            전체 기록 삭제
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="rounded-xl border border-[#DED8CE] bg-white p-10 text-center space-y-4">
          <Award className="mx-auto h-9 w-9 text-[#1E3A5F]/60" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-display text-lg font-bold text-[#18181B]">
              아직 저장된 퀴즈쇼 기록이 없습니다
            </p>
            <p className="text-sm text-[#52525B]">
              퀴즈쇼를 마친 뒤 ‘결과 저장하기’를 누르면 이곳에 반별·개인별 기록이 남습니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartQuiz}
            className="inline-flex items-center justify-center rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#162C49] cursor-pointer"
          >
            첫 퀴즈쇼 시작하기
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#DED8CE] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#DED8CE] bg-[#F8F7F4] text-xs font-semibold text-[#52525B]">
              <tr>
                <th className="px-5 py-3.5">날짜</th>
                <th className="px-5 py-3.5">우승 모둠 / 도전자</th>
                <th className="px-5 py-3.5">진행 방식</th>
                <th className="px-5 py-3.5">시대 범위</th>
                <th className="px-5 py-3.5 text-right">점수</th>
                <th className="px-5 py-3.5 text-right">정답률</th>
                <th className="px-5 py-3.5 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {entries.map((entry) => {
                const formattedDate = new Date(entry.dateIso).toLocaleDateString('ko-KR', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                });
                return (
                  <tr key={entry.id} className="hover:bg-[#F8F7F4]/60">
                    <td className="px-5 py-4 font-mono-num text-xs text-[#52525B] whitespace-nowrap">
                      {formattedDate}
                    </td>
                    <td className="px-5 py-4 font-semibold text-[#18181B]">
                      <div>{entry.winnerLabel}</div>
                      {entry.teamBreakdown && entry.teamBreakdown.length > 0 && (
                        <div className="mt-0.5 text-xs font-normal text-[#52525B]">
                          {entry.teamBreakdown.map((t) => `${t.name} ${t.score}점`).join(' · ')}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#52525B] whitespace-nowrap">
                      {entry.mode === 'team' ? '모둠 대항전' : '개인 도전'}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#52525B] whitespace-nowrap">
                      {entry.eraFilter === 'all' ? '전체 시대' : ERA_LABELS[entry.eraFilter]}
                    </td>
                    <td className="px-5 py-4 text-right font-mono-num font-bold text-[#1E3A5F] whitespace-nowrap">
                      {entry.score}점
                    </td>
                    <td className="px-5 py-4 text-right font-mono-num text-xs text-[#18181B] whitespace-nowrap">
                      {entry.accuracyPercent}% ({entry.totalQuestions}문항)
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(entry.id)}
                        aria-label="기록 삭제"
                        className="rounded p-1 text-[#52525B] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
