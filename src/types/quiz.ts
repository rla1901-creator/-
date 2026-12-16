export type EraId = 'joseon' | 'enlightenment' | 'colonial' | 'modern';

export type EraFilter = 'all' | EraId;

export type QuestionType = 'multiple' | 'ox';

export type Difficulty = '기본' | '심화';

export type GameMode = 'team' | 'solo';

export type AppSection = 'quiz' | 'timeline' | 'bank' | 'hall';

export type QuizPhase = 'SETUP' | 'PLAYING' | 'REVEALED' | 'SUMMARY';

export interface QuizQuestion {
  id: string;
  era: EraId;
  year: string;
  type: QuestionType;
  difficulty: Difficulty;
  prompt: string;
  options: string[]; // For 'ox', ['O', 'X']
  correctIndex: number;
  hint: string;
  explanation: string;
  historicalSource: string;
  isCustom?: boolean;
  enabled?: boolean;
}

export interface Team {
  id: string;
  name: string;
  score: number;
  correctCount: number;
}

export interface AnsweredRecord {
  question: QuizQuestion;
  selectedIndex: number | null;
  isCorrect: boolean;
  awardedToTeamId?: string | null;
  usedHint: boolean;
  usedFiftyFifty: boolean;
}

export interface TimelineMilestone {
  id: string;
  year: string;
  era: EraId;
  title: string;
  summary: string;
  significance: string;
  keyFigures: string[];
  imageUrl?: string;
}

export interface HallOfFameEntry {
  id: string;
  dateIso: string;
  mode: GameMode;
  eraFilter: EraFilter;
  totalQuestions: number;
  winnerLabel: string;
  score: number;
  accuracyPercent: number;
  teamBreakdown?: { name: string; score: number }[];
}

export const ERA_LABELS: Record<EraId, string> = {
  joseon: '조선시대 무예·민속',
  enlightenment: '개화기·근대 체육 도입',
  colonial: '일제강점기 민족 체육',
  modern: '광복 이후 근대 스포츠',
};

export const ERA_SHORT_LABELS: Record<EraId, string> = {
  joseon: '조선시대',
  enlightenment: '개화기',
  colonial: '일제강점기',
  modern: '광복·현대 초',
};

export const ERA_YEARS: Record<EraId, string> = {
  joseon: '1392–1894',
  enlightenment: '1895–1910',
  colonial: '1910–1945',
  modern: '1945–1976',
};
