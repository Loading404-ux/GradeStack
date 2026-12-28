export type UserRole = 'STUDENT' | 'FACULTY';
export type FolderCategory = 'DSA' | 'COURSE';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type ProgressStatus = 'UNSOLVED' | 'ATTEMPTED' | 'SOLVED';

export interface ProblemSummary {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  status: ProgressStatus;
  hints: string[];
  statementPreview: string;
  sampleTestCount: number;
}

export interface FolderGroup {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: FolderCategory;
  semester?: number;
  problems: ProblemSummary[];
}

export interface StreakDay {
  date: string; // YYYY-MM-DD in local timezone
  uniqueSolvedCount: number;
}

export interface UpcomingDeadline {
  id: string;
  title: string;
  course: string;
  dueIso: string;
  dueLabel: string;
  alarmStage: '48h' | '24h' | '3h';
  classroomUrl: string;
}
