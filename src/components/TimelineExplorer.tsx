import React, { useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { TIMELINE_MILESTONES } from '../data/timeline';
import { ERA_LABELS, ERA_SHORT_LABELS, ERA_YEARS, EraFilter, EraId } from '../types/quiz';
import { HistoricalImage } from './HistoricalImage';

interface TimelineExplorerProps {
  onStartEraQuiz: (era: EraFilter) => void;
}

const ERA_GALLERY: { era: EraId; image: string; caption: string }[] = [
  {
    era: 'joseon',
    image: '/src/assets/images/era_joseon_martial_arts_1797421527632.jpg',
    caption: '《무예도보통지》와 전통 활쏘기·씨름·택견',
  },
  {
    era: 'enlightenment',
    image: '/src/assets/images/era_enlightenment_ymca_1797421525606.jpg',
    caption: '〈교육입국조서〉와 근대 학교 체조·YMCA 구기 스포츠',
  },
  {
    era: 'colonial',
    image: '/src/assets/images/era_modern_marathon_hero_1797421528759.jpg',
    caption: '조선체육회 창립과 손기정·남승룡의 베를린 쾌거',
  },
];

export const TimelineExplorer: React.FC<TimelineExplorerProps> = ({ onStartEraQuiz }) => {
  const [selectedEra, setSelectedEra] = useState<EraFilter>('all');
  const [expandedId, setExpandedId] = useState<string>(TIMELINE_MILESTONES[0].id);

  const visibleMilestones =
    selectedEra === 'all'
      ? TIMELINE_MILESTONES
      : TIMELINE_MILESTONES.filter((m) => m.era === selectedEra);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* Header & Era Visual Strip */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DED8CE] pb-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#1E3A5F]">시대별 핵심 사료 연표 · 1392–1976</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] text-balance">
              한국 체육사 흐름 한눈에 살펴보기
            </h1>
            <p className="text-sm text-[#52525B] max-w-2xl">
              퀴즈쇼 시작 전 수업 도입 자료로 활용하거나, 특정 시대를 선택해 핵심 사건과 인물을 확인한 뒤 바로 문제를 풀어보세요.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onStartEraQuiz(selectedEra)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#162C49] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            {selectedEra === 'all' ? '전체 시대 퀴즈 시작' : `${ERA_SHORT_LABELS[selectedEra]} 퀴즈 시작`}
          </button>
        </div>

        {/* 3 Historical Visual Plates */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ERA_GALLERY.map((item) => (
            <button
              key={item.era}
              type="button"
              onClick={() => setSelectedEra(item.era)}
              className={`group overflow-hidden rounded-xl border text-left transition-colors duration-150 cursor-pointer bg-white ${
                selectedEra === item.era
                  ? 'border-[#1E3A5F]'
                  : 'border-[#DED8CE] hover:border-[#1E3A5F]/60'
              }`}
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE6]">
                <HistoricalImage
                  src={item.image}
                  alt={item.caption}
                  fallbackTitle={ERA_LABELS[item.era]}
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between text-xs text-[#52525B] tabular-nums">
                  <span className="font-semibold text-[#1E3A5F]">{ERA_SHORT_LABELS[item.era]}</span>
                  <span className="font-mono-num">{ERA_YEARS[item.era]}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[#18181B] leading-snug">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Era Filter Bar */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedEra('all')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                selectedEra === 'all'
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-[#EFECE6] text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              전체 연표 ({TIMELINE_MILESTONES.length})
            </button>
            {(['joseon', 'enlightenment', 'colonial', 'modern'] as EraId[]).map((era) => (
              <button
                key={era}
                type="button"
                onClick={() => setSelectedEra(era)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedEra === era
                    ? 'bg-[#1E3A5F] text-white'
                    : 'bg-[#EFECE6] text-[#52525B] hover:text-[#18181B]'
                }`}
              >
                {ERA_LABELS[era]}
              </button>
            ))}
          </div>
          <span className="font-mono-num text-xs text-[#52525B]">
            표시된 사건 {visibleMilestones.length}건
          </span>
        </div>

        {/* Chronological List */}
        <div className="rounded-xl border border-[#DED8CE] bg-white divide-y divide-[#DED8CE]">
          {visibleMilestones.map((item) => {
            const isOpen = expandedId === item.id;
            return (
              <article key={item.id} className="p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? '' : item.id)}
                  className="flex w-full flex-col sm:flex-row sm:items-baseline justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-5">
                    <span className="font-mono-num w-28 shrink-0 text-sm font-bold text-[#1E3A5F]">
                      {item.year}
                    </span>
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#18181B]">{item.title}</h2>
                      <p className="mt-1 text-xs text-[#52525B]">
                        {ERA_LABELS[item.era]} · 주요 인물/키워드: {item.keyFigures.join(', ')}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#1E3A5F] whitespace-nowrap shrink-0">
                    {isOpen ? '접기' : '사료 해설 보기'}
                  </span>
                </button>

                {isOpen && (
                  <div className="mt-4 sm:pl-33 space-y-3">
                    <p className="text-sm leading-relaxed text-[#18181B]">{item.summary}</p>
                    <div className="rounded-lg border border-[#DED8CE] bg-[#F8F7F4] p-4 space-y-2">
                      <p className="text-xs font-semibold text-[#1E3A5F]">체육사적 의의</p>
                      <p className="text-sm leading-relaxed text-[#52525B]">{item.significance}</p>
                    </div>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => onStartEraQuiz(item.era)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A5F] hover:underline underline-offset-4 cursor-pointer"
                      >
                        {ERA_SHORT_LABELS[item.era]} 문제 바로 풀기
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
