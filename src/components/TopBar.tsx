import React from 'react';
import { AppSection, QuizPhase } from '../types/quiz';

interface TopBarProps {
  activeSection: AppSection;
  quizPhase: QuizPhase;
  onNavigate: (section: AppSection) => void;
  onPrimaryAction: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  quizPhase,
  onNavigate,
  onPrimaryAction,
}) => {
  const isQuizRunning = activeSection === 'quiz' && (quizPhase === 'PLAYING' || quizPhase === 'REVEALED');

  const navItems: { id: AppSection; label: string }[] = [
    { id: 'quiz', label: '홈 · 퀴즈 설정' },
    { id: 'timeline', label: '연표 탐험' },
    { id: 'bank', label: '문제 은행' },
    { id: 'hall', label: '명예의 전당' },
  ];

  return (
    <header className="border-b border-[#DED8CE] bg-[#F8F7F4]">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('quiz')}
          className="font-display text-lg font-bold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F]"
        >
          한국 체육사 퀴즈쇼
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F] ${
                  isActive
                    ? 'text-[#1E3A5F] font-semibold underline decoration-2 underline-offset-8'
                    : 'text-[#52525B] hover:text-[#18181B] hover:underline underline-offset-8'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] ${
              isQuizRunning
                ? 'bg-[#EFECE6] text-[#18181B] border border-[#DED8CE] hover:bg-[#E5E0D8]'
                : 'bg-[#1E3A5F] text-white hover:bg-[#162C49]'
            }`}
          >
            {isQuizRunning ? '퀴즈 초기화' : '퀴즈쇼 시작'}
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="모바일 탐색 메뉴"
        className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-[#DED8CE] px-4 py-2.5 text-xs font-medium"
      >
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'text-[#1E3A5F] font-semibold underline underline-offset-4' : 'text-[#52525B]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
