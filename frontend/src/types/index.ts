export type Role = 'USER' | 'ADMIN';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export type JudgeType = 'STANDARD' | 'SPECIAL' | 'FLOATING_POINT' | 'INTERACTIVE';

export type Language = 'CPP' | 'JAVA' | 'PYTHON';

export type SubmissionStatus =
  | 'PENDING'
  | 'RUNNING'
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'TIME_LIMIT_EXCEEDED'
  | 'MEMORY_LIMIT_EXCEEDED'
  | 'RUNTIME_ERROR'
  | 'COMPILATION_ERROR';

export interface User {
  id: string;
  username: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface Problem {
  id: string;
  title: string;
  slug: string;
  difficulty: Difficulty;
  judgeType: JudgeType;
  timeLimit: number; // in ms
  memoryLimit: number; // in MB
  precision?: number | null;
  statement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  // UI helper fields
  status?: 'Solved' | 'Attempted' | 'Not Attempted';
  acceptanceRate?: number;
}

export interface TestCase {
  id: string;
  input: string;
  output: string;
  isHidden: boolean;
  problemId: string;
  createdAt: string;
}

export interface Submission {
  id: string;
  userId: string;
  problemId: string;
  language: Language;
  code: string;
  status: SubmissionStatus;
  executionTime: number | null; // in ms
  memoryUsed: number | null; // in KB/MB
  errorMessage: string | null;
  passedTestCases: number;
  failedTestCaseId: string | null;
  createdAt: string;
  updatedAt: string;
  // Populated fields
  problem?: {
    id: string;
    title: string;
    slug: string;
  };
  user?: {
    id: string;
    username: string;
  };
}

export interface UserStats {
  totalSubmissions: number;
  acceptedSubmissions: number;
  acceptanceRate: number;
  solvedCount: number;
  difficultyDistribution: {
    EASY: number;
    MEDIUM: number;
    HARD: number;
  };
  statusDistribution: {
    ACCEPTED: number;
    WRONG_ANSWER: number;
    TIME_LIMIT_EXCEEDED: number;
    MEMORY_LIMIT_EXCEEDED: number;
    RUNTIME_ERROR: number;
    COMPILATION_ERROR: number;
  };
}

export interface LegacyUserStats extends Partial<UserStats> {
  accepted?: number;
  wrongAnswer?: number;
  runtimeError?: number;
  compilationError?: number;
  timeLimitExceeded?: number;
  memoryLimitExceeded?: number;
  solvedProblems?: number;
}
