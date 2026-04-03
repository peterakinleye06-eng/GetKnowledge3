export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: 'student' | 'parent';
  schoolName?: string;
  state?: string;
  examTarget?: 'JAMB' | 'WAEC' | 'JAMB_AND_WAEC';
  profileImageUrl?: string;
  bio?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  message: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  examType: 'JAMB' | 'WAEC';
  iconUrl?: string;
}

export interface PracticeQuestion {
  id: string;
  questionText: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
    E?: string;
  };
  examYear: number;
  examType: 'JAMB' | 'WAEC';
  difficultyLevel: 'easy' | 'medium' | 'hard';
  questionNumber: number;
}

export interface PracticeSession {
  id: string;
  courseId: string;
  courseTitle: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  startedAt: string;
  completedAt?: string;
  durationMinutes: number;
}

export interface DailyChallenge {
  id: string;
  date: string;
  courseId: string;
  challengeType: 'multiple_choice' | 'problem_solving' | 'essay';
  questionText: string;
  description: string;
  difficultyLevel: 'easy' | 'medium' | 'hard';
  isCompleted: boolean;
}

export interface Streak {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate?: string;
}

export interface StudentProgress {
  totalSessions: number;
  overallAccuracy: number;
  score?: number;
  correctAnswers?: number;
  totalQuestions?: number;
  durationMinutes?: number;
}

export interface LibraryBook {
  id: string;
  title: string;
  author: string;
  coverImageUrl?: string;
  subject: string;
  examType: 'JAMB' | 'WAEC';
  fileSizeMb?: number;
  progressPercentage?: number;
  isCompleted?: boolean;
}

export interface TutorSession {
  id: string;
  topic: string;
  subject: string;
  sessionType: 'explanation' | 'teaching' | 'assessment';
  startedAt: string;
  endedAt?: string;
  assessmentScore?: number;
}

export interface ExamDate {
  exam_type: 'JAMB' | 'WAEC';
  exam_date: string;
  days_remaining: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  badgeIconUrl?: string;
  unlockedAt?: string;
  isUnlocked: boolean;
}
