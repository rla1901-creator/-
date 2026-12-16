import React from 'react';
import { ArrowRight, Clock, Play, Users, User } from 'lucide-react';
import {
  ERA_LABELS,
  ERA_YEARS,
  EraFilter,
  EraId,
  GameMode,
  QuizQuestion,
  Team,
} from '../types/quiz';
import { HistoricalImage } from './HistoricalImage';

interface SetupLobbyProps {
  questions: QuizQuestion[];
  mode: GameMode;
  eraFilter: EraFilter;
  questionLimit: number;
  timeLimitSec: number;
  teams: Team[];
  teamCount: number;
  onChangeMode: (mode: GameMode) => void;
  onChangeEraFilter: (era: EraFilter) => void;
  onChangeQuestionLimit: (count: number) => void;
  onChangeTimeLimit: (sec: number) => void;
  onChangeTeamCount: (count: number) => void;
  onUpdateTeamName: (teamId: string, name: string) => void;
  onStartQuiz: () => void;
  onOpenTimeline: () => void;
}

const ERA_ORDER: EraId[] = ['joseon', 'enlightenment', 'colonial', 'modern'];

export const SetupLobby: React.FC<SetupLobbyProps> = ({
  questions,
  mode,
  eraFilter,
  questionLimit,
  timeLimitSec,
  teams,
  teamCount,
  onChangeMode,
  onChangeEraFilter,
  onChangeQuestionLimit,
  onChangeTimeLimit,
  onChangeTeamCount,
  onUpdateTeamName,
  onStartQuiz,
  onOpenTimeline,
}) => {
  const activeQuestions = questions.filter((q) => q.enabled !== false);
  const filteredCount =
    eraFilter === 'all'
      ? activeQuestions.length
      : activeQuestions.filter((q) => q.era === eraFilter).length;

  const actualPlayCount = questionLimit === 0 ? filteredCount : Math.min(questionLimit, filteredCount);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 space-y-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8">
        <div className="lg:col-span-6 flex flex-col justify-between py-2">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-wide text-[#1E3A5F]">
              한국 체육사 수업 아카이브 · 1392–1976
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.2] text-[#18181B] text-balance">
              조선의 무예에서 근대 올림픽까지, 교실 속 체육사 퀴즈쇼
            </h1>
            <p className="text-base leading-relaxed text-[#52525B] max-w-xl">
              《무예도보통지》와 전통 민속놀이부터 〈교육입국조서〉, 황성기독교청년회, 조선체육회,
              손기정·서윤복의 마라톤까지 핵심 사료를 모둠 대항전과 개인 도전 모드로 함께 풀어보세요.
            </p>
          </div>

          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartQuiz}
                disabled={filteredCount === 0}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#162C49] disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                퀴즈쇼 시작하기 ({actualPlayCount}문항)
              </button>
              <button
                type="button"
                onClick={onOpenTimeline}
                className="inline-flex items-center gap-2 rounded-lg border border-[#DED8CE] bg-white px-5 py-3 text-sm font-semibold text-[#18181B] transition-colors duration-150 hover:bg-[#EFECE6] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
              >
                연표 먼저 훑어보기
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#52525B] tabular-nums">
              <span>수록 문항 {activeQuestions.length}개</span>
              <span aria-hidden="true">·</span>
              <span>4개 시대 구분</span>
              <span aria-hidden="true">·</span>
              <span>모둠 점수판 &amp; 50:50 찬스 지원</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] overflow-hidden rounded-xl border border-[#DED8CE] bg-[#EFECE6]">
            <HistoricalImage
              src="/src/assets/images/hero_joseon_sports_scroll_1797421527807.jpg"
              alt="조선시대 씨름과 국궁에서 근대 마라톤 트랙으로 이어지는 한국 체육사 일러스트"
              fallbackTitle="조선~근대 한국 체육사 화보"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5">
              <p className="text-xs font-medium text-white/80">
                전통 민속체육 · 개화기 학교체조 · 민족 체육 · 국제무대 도약
              </p>
              <p className="mt-0.5 font-display text-base font-semibold text-white">
                시대별 핵심 사료와 함께하는 수업 참여형 퀴즈 무대
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Classroom Setup Configuration Deck */}
      <section
        aria-label="수업 진행 설정"
        className="rounded-xl border border-[#DED8CE] bg-white p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 border-b border-[#DED8CE] pb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#18181B]">퀴즈쇼 진행 설정</h2>
            <p className="mt-1 text-sm text-[#52525B]">
              수업 형태에 맞춰 진행 방식, 시대 범위, 문항 수와 제한 시간을 선택하세요.
            </p>
          </div>
          <span className="font-mono-num text-xs font-medium text-[#52525B]">
            선택 가능 문항: {filteredCount}문항
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left column: Mode + Era */}
          <div className="lg:col-span-7 space-y-6">
            {/* Mode Selector */}
            <div>
              <label className="block text-sm font-semibold text-[#18181B] mb-2.5">
                진행 방식
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onChangeMode('team')}
                  className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] ${
                    mode === 'team'
                      ? 'border-[#1E3A5F] bg-[#1E3A5F]/5 text-[#18181B]'
                      : 'border-[#DED8CE] bg-white text-[#52525B] hover:bg-[#F8F7F4]'
                  }`}
                >
                  <Users
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      mode === 'team' ? 'text-[#1E3A5F]' : 'text-[#52525B]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#18181B] whitespace-nowrap">
                      모둠 대항전 (교실용)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                      칠판/프로젝터에 띄우고 2~4개 모둠에 실시간 점수를 부여합니다.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeMode('solo')}
                  className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] ${
                    mode === 'solo'
                      ? 'border-[#1E3A5F] bg-[#1E3A5F]/5 text-[#18181B]'
                      : 'border-[#DED8CE] bg-white text-[#52525B] hover:bg-[#F8F7F4]'
                  }`}
                >
                  <User
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      mode === 'solo' ? 'text-[#1E3A5F]' : 'text-[#52525B]'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#18181B] whitespace-nowrap">
                      개인 도전 모드
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#52525B]">
                      학생 개인이 스스로 문제를 풀며 연속 정답과 정확도를 기록합니다.
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Era Scope */}
            <div>
              <label className="block text-sm font-semibold text-[#18181B] mb-2.5">
                출제 시대 범위
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onChangeEraFilter('all')}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    eraFilter === 'all'
                      ? 'bg-[#1E3A5F] text-white'
                      : 'bg-[#EFECE6] text-[#52525B] hover:text-[#18181B]'
                  }`}
                >
                  전체 시대 ({activeQuestions.length})
                </button>
                {ERA_ORDER.map((era) => {
                  const count = activeQuestions.filter((q) => q.era === era).length;
                  const active = eraFilter === era;
                  return (
                    <button
                      key={era}
                      type="button"
                      onClick={() => onChangeEraFilter(era)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                        active
                          ? 'bg-[#1E3A5F] text-white'
                          : 'bg-[#EFECE6] text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      {ERA_LABELS[era]} ({count})
                    </button>
                  );
                })}
              </div>
              {eraFilter !== 'all' && (
                <p className="mt-2 text-xs text-[#52525B]">
                  선택된 시대: {ERA_LABELS[eraFilter]} ({ERA_YEARS[eraFilter]})
                </p>
              )}
            </div>

            {/* Question Count & Timer */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
              <div>
                <label className="block text-sm font-semibold text-[#18181B] mb-2.5">
                  출제 문항 수
                </label>
                <div className="inline-flex rounded-lg bg-[#EFECE6] p-1">
                  {[5, 10, 15, 0].map((val) => {
                    const active = questionLimit === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => onChangeQuestionLimit(val)}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                          active
                            ? 'bg-white text-[#18181B] shadow-xs'
                            : 'text-[#52525B] hover:text-[#18181B]'
                        }`}
                      >
                        {val === 0 ? '전체' : `${val}문항`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-[#18181B] mb-2.5">
                  <Clock className="h-4 w-4 text-[#52525B]" aria-hidden="true" />
                  문항별 제한 시간
                </label>
                <div className="inline-flex rounded-lg bg-[#EFECE6] p-1">
                  {[20, 30, 0].map((sec) => {
                    const active = timeLimitSec === sec;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => onChangeTimeLimit(sec)}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                          active
                            ? 'bg-white text-[#18181B] shadow-xs'
                            : 'text-[#52525B] hover:text-[#18181B]'
                        }`}
                      >
                        {sec === 0 ? '무제한' : `${sec}초`}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right column: Team roster OR Solo rules */}
          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#DED8CE] pt-6 lg:pt-0 lg:pl-8 flex flex-col justify-between">
            {mode === 'team' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <label className="text-sm font-semibold text-[#18181B]">참가 모둠 구성</label>
                  <div className="inline-flex rounded-lg bg-[#EFECE6] p-1">
                    {[2, 3, 4].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => onChangeTeamCount(cnt)}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                          teamCount === cnt
                            ? 'bg-white text-[#18181B] shadow-xs'
                            : 'text-[#52525B] hover:text-[#18181B]'
                        }`}
                      >
                        {cnt}팀
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {teams.slice(0, teamCount).map((team, idx) => (
                    <div key={team.id} className="flex items-center gap-3">
                      <span className="font-mono-num w-12 text-xs font-semibold text-[#52525B] shrink-0">
                        {idx + 1}모둠
                      </span>
                      <input
                        type="text"
                        value={team.name}
                        maxLength={16}
                        onChange={(e) => onUpdateTeamName(team.id, e.target.value)}
                        placeholder={`모둠 ${idx + 1} 이름`}
                        className="w-full rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-2 text-sm font-medium text-[#18181B] focus:border-[#1E3A5F] focus:bg-white focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                <p className="text-xs leading-relaxed text-[#52525B]">
                  퀴즈 진행 중에도 모둠별 점수(+100 / +50 / -50)를 교사가 자유롭게 조정할 수 있습니다.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-[#18181B]">개인 도전 점수 규칙</h3>
                <ul className="space-y-2.5 text-sm text-[#52525B]">
                  <li className="flex items-baseline justify-between border-b border-[#EFECE6] pb-2">
                    <span>기본 정답</span>
                    <span className="font-mono-num font-semibold text-[#18181B]">+100점</span>
                  </li>
                  <li className="flex items-baseline justify-between border-b border-[#EFECE6] pb-2">
                    <span>심화 문제 보너스</span>
                    <span className="font-mono-num font-semibold text-[#18181B]">+50점</span>
                  </li>
                  <li className="flex items-baseline justify-between border-b border-[#EFECE6] pb-2">
                    <span>연속 정답(콤보) 추가</span>
                    <span className="font-mono-num font-semibold text-[#18181B]">+20점 × 콤보</span>
                  </li>
                  <li className="flex items-baseline justify-between">
                    <span>힌트·50:50 찬스 사용 시</span>
                    <span className="font-mono-num font-semibold text-[#52525B]">감점 없음 (연습용)</span>
                  </li>
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={onStartQuiz}
              disabled={filteredCount === 0}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A5F] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#162C49] disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              {mode === 'team' ? '모둠 대항전 시작' : '개인 도전 시작'} ({actualPlayCount}문항)
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
