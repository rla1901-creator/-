import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Plus, RotateCcw, Search, Trash2, X } from 'lucide-react';
import {
  Difficulty,
  ERA_LABELS,
  ERA_SHORT_LABELS,
  EraFilter,
  EraId,
  QuestionType,
  QuizQuestion,
} from '../types/quiz';

interface QuestionBankProps {
  questions: QuizQuestion[];
  onAddQuestion: (question: QuizQuestion) => void;
  onToggleQuestion: (id: string) => void;
  onDeleteQuestion: (id: string) => void;
  onResetDefaults: () => void;
}

export const QuestionBank: React.FC<QuestionBankProps> = ({
  questions,
  onAddQuestion,
  onToggleQuestion,
  onDeleteQuestion,
  onResetDefaults,
}) => {
  const [eraFilter, setEraFilter] = useState<EraFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Add custom question form state
  const [newEra, setNewEra] = useState<EraId>('joseon');
  const [newYear, setNewYear] = useState('');
  const [newType, setNewType] = useState<QuestionType>('multiple');
  const [newDifficulty, setNewDifficulty] = useState<Difficulty>('기본');
  const [newPrompt, setNewPrompt] = useState('');
  const [newOptions, setNewOptions] = useState(['', '', '', '']);
  const [newCorrectIndex, setNewCorrectIndex] = useState(0);
  const [newHint, setNewHint] = useState('');
  const [newExplanation, setNewExplanation] = useState('');
  const [newSource, setNewSource] = useState('');
  const [formError, setFormError] = useState('');

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (eraFilter !== 'all' && q.era !== eraFilter) return false;
      if (!qLower) return true;
      return (
        q.prompt.toLowerCase().includes(qLower) ||
        q.year.toLowerCase().includes(qLower) ||
        q.explanation.toLowerCase().includes(qLower) ||
        q.options.some((opt) => opt.toLowerCase().includes(qLower))
      );
    });
  }, [questions, eraFilter, searchQuery]);

  const enabledCount = questions.filter((q) => q.enabled !== false).length;

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(questions, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'korean-sports-history-questions.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrompt.trim()) {
      setFormError('문제 지문을 입력해 주세요.');
      return;
    }

    const finalOptions =
      newType === 'ox' ? ['O', 'X'] : newOptions.map((o) => o.trim());

    if (newType === 'multiple' && finalOptions.some((o) => !o)) {
      setFormError('4지선다 보기 4개를 모두 입력해 주세요.');
      return;
    }

    const created: QuizQuestion = {
      id: `custom-${Date.now()}`,
      era: newEra,
      year: newYear.trim() || '시대 미상',
      type: newType,
      difficulty: newDifficulty,
      prompt: newPrompt.trim(),
      options: finalOptions,
      correctIndex: newType === 'ox' ? Math.min(newCorrectIndex, 1) : newCorrectIndex,
      hint: newHint.trim() || '교사가 직접 출제한 문항입니다.',
      explanation: newExplanation.trim() || '정답 해설이 등록되지 않았습니다.',
      historicalSource: newSource.trim() || '교사 자작 문항',
      isCustom: true,
      enabled: true,
    };

    onAddQuestion(created);
    setNewPrompt('');
    setNewYear('');
    setNewOptions(['', '', '', '']);
    setNewCorrectIndex(0);
    setNewHint('');
    setNewExplanation('');
    setNewSource('');
    setFormError('');
    setShowAddForm(false);
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10 space-y-6">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#DED8CE] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#1E3A5F]">
            교사용 출제 관리 · 활성 문항 {enabledCount} / 전체 {questions.length}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B]">
            문제 은행 및 맞춤 문항 추가
          </h1>
          <p className="text-sm text-[#52525B]">
            수업 진도에 맞춰 특정 문항을 끄거나 켜고, 학교 시험 대비용 새 문제를 직접 추가할 수 있습니다.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C49] cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            새 문제 추가
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#EFECE6] cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            JSON 내보내기
          </button>
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED8CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#52525B] hover:text-[#B91C1C] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            기본 문항 복원
          </button>
        </div>
      </section>

      {/* Custom Question Creator Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateSubmit}
          className="rounded-xl border border-[#1E3A5F] bg-white p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#DED8CE] pb-3">
            <h2 className="font-display text-lg font-bold text-[#18181B]">새 퀴즈 문항 작성</h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              aria-label="작성 폼 닫기"
              className="rounded p-1 text-[#52525B] hover:bg-[#EFECE6] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {formError && (
            <p className="rounded-lg border border-[#B91C1C]/30 bg-[#B91C1C]/5 px-3 py-2 text-xs font-semibold text-[#B91C1C]">
              {formError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1.5">시대</label>
              <select
                value={newEra}
                onChange={(e) => setNewEra(e.target.value as EraId)}
                className="w-full rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B]"
              >
                {(['joseon', 'enlightenment', 'colonial', 'modern'] as EraId[]).map((era) => (
                  <option key={era} value={era}>
                    {ERA_LABELS[era]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1.5">핵심 연도</label>
              <input
                type="text"
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                placeholder="예: 1920년"
                className="w-full rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1.5">문항 유형</label>
              <select
                value={newType}
                onChange={(e) => {
                  const t = e.target.value as QuestionType;
                  setNewType(t);
                  setNewCorrectIndex(0);
                }}
                className="w-full rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B]"
              >
                <option value="multiple">4지선다 객관식</option>
                <option value="ox">O / X 퀴즈</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1.5">난이도</label>
              <select
                value={newDifficulty}
                onChange={(e) => setNewDifficulty(e.target.value as Difficulty)}
                className="w-full rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B]"
              >
                <option value="기본">기본</option>
                <option value="심화">심화</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#18181B] mb-1.5">문제 지문</label>
            <textarea
              rows={2}
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              placeholder="수업에서 다룰 질문을 입력하세요."
              className="w-full rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B]"
            />
          </div>

          {newType === 'multiple' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {newOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="correctOption"
                    checked={newCorrectIndex === idx}
                    onChange={() => setNewCorrectIndex(idx)}
                    aria-label={`${idx + 1}번을 정답으로 지정`}
                    className="h-4 w-4 accent-[#1E3A5F] cursor-pointer"
                  />
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...newOptions];
                      next[idx] = e.target.value;
                      setNewOptions(next);
                    }}
                    placeholder={`보기 ${idx + 1} ${newCorrectIndex === idx ? '(정답)' : ''}`}
                    className="w-full rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B]"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold text-[#18181B]">정답 선택:</span>
              {['O', 'X'].map((label, idx) => (
                <label key={label} className="inline-flex items-center gap-1.5 text-sm font-semibold cursor-pointer">
                  <input
                    type="radio"
                    name="oxCorrect"
                    checked={newCorrectIndex === idx}
                    onChange={() => setNewCorrectIndex(idx)}
                    className="h-4 w-4 accent-[#1E3A5F]"
                  />
                  {label}
                </label>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1.5">힌트 (선택)</label>
              <input
                type="text"
                value={newHint}
                onChange={(e) => setNewHint(e.target.value)}
                placeholder="학생들에게 줄 단서"
                className="w-full rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1.5">해설</label>
              <input
                type="text"
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
                placeholder="정답 공개 후 보여줄 설명"
                className="w-full rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#18181B] mb-1.5">관련 사료/출처</label>
              <input
                type="text"
                value={newSource}
                onChange={(e) => setNewSource(e.target.value)}
                placeholder="예: 교과서 124쪽"
                className="w-full rounded-lg border border-[#DED8CE] bg-[#F8F7F4] px-3 py-2 text-sm text-[#18181B]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-[#DED8CE] px-4 py-2 text-xs font-semibold text-[#52525B] hover:bg-[#EFECE6] cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1E3A5F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#162C49] cursor-pointer"
            >
              문항 저장하기
            </button>
          </div>
        </form>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEraFilter('all')}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              eraFilter === 'all'
                ? 'bg-[#1E3A5F] text-white'
                : 'bg-[#EFECE6] text-[#52525B] hover:text-[#18181B]'
            }`}
          >
            전체 ({questions.length})
          </button>
          {(['joseon', 'enlightenment', 'colonial', 'modern'] as EraId[]).map((era) => (
            <button
              key={era}
              type="button"
              onClick={() => setEraFilter(era)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                eraFilter === era
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-[#EFECE6] text-[#52525B] hover:text-[#18181B]'
              }`}
            >
              {ERA_SHORT_LABELS[era]}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="키워드, 연도, 인물 검색..."
            className="w-full rounded-lg border border-[#DED8CE] bg-white py-2 pl-9 pr-3 text-sm text-[#18181B] focus:border-[#1E3A5F] focus:outline-none"
          />
        </div>
      </div>

      {/* Question List */}
      <div className="rounded-xl border border-[#DED8CE] bg-white divide-y divide-[#DED8CE]">
        {filteredQuestions.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#52525B]">
            검색 조건에 일치하는 문항이 없습니다.
          </div>
        ) : (
          filteredQuestions.map((q) => {
            const isEnabled = q.enabled !== false;
            return (
              <div
                key={q.id}
                className={`p-5 sm:p-6 transition-opacity ${isEnabled ? '' : 'opacity-55 bg-[#F8F7F4]'}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#52525B]">
                      <span className="font-semibold text-[#1E3A5F]">{ERA_SHORT_LABELS[q.era]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">{q.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.type === 'ox' ? 'O / X' : '4지선다'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.difficulty}</span>
                      {q.isCustom && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#047857]">직접 추가함</span>
                        </>
                      )}
                    </div>

                    <p className="text-base font-semibold text-[#18181B] leading-snug">{q.prompt}</p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#52525B]">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#047857]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        정답: {q.options[q.correctIndex]}
                      </span>
                      <span>출처: {q.historicalSource}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleQuestion(q.id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        isEnabled
                          ? 'border-[#1E3A5F] bg-[#1E3A5F]/5 text-[#1E3A5F]'
                          : 'border-[#DED8CE] bg-white text-[#52525B]'
                      }`}
                    >
                      {isEnabled ? '출제 포함' : '출제 제외'}
                    </button>
                    {q.isCustom && (
                      <button
                        type="button"
                        onClick={() => onDeleteQuestion(q.id)}
                        aria-label="직접 추가한 문제 삭제"
                        className="rounded-lg border border-[#DED8CE] p-1.5 text-[#52525B] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
