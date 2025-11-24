export enum UserStatus {
  TRIAL = 'TRIAL',
  EXPIRED = 'EXPIRED',
  SUBSCRIBED = 'SUBSCRIBED'
}

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: number; // Timestamp
  status: UserStatus;
  xp: number;
  badges: string[];
  invitedCount: number;
  completedDailyChallenge: boolean;
  bookmarks: string[]; // Verse references
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BibleBook {
  name: string;
  chapters: number;
  testament: 'Old' | 'New';
}

export type View = 'AUTH' | 'PAYWALL' | 'HOME' | 'BIBLE' | 'CHALLENGES' | 'QUIZ' | 'PROFILE' | 'INVITE';

export interface Challenge {
  id: string;
  title: string;
  reward: number; // XP
  completed: boolean;
  type: 'read' | 'quiz' | 'memorize';
}