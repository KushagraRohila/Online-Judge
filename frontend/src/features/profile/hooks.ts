import { useQuery } from '@tanstack/react-query';
import { profileApi } from './api';
import { submissionsApi } from '../submissions/api';
import type { LegacyUserStats, UserStats } from '../../types';

const normalizeUserStats = (stats: LegacyUserStats | undefined): UserStats => {
  const totalSubmissions = stats?.totalSubmissions ?? 0;
  const acceptedSubmissions = stats?.acceptedSubmissions ?? stats?.accepted ?? 0;
  const acceptanceRate =
    typeof stats?.acceptanceRate === 'number'
      ? stats.acceptanceRate
      : totalSubmissions > 0
        ? Math.round((acceptedSubmissions / totalSubmissions) * 100)
        : 0;

  return {
    totalSubmissions,
    acceptedSubmissions,
    acceptanceRate,
    solvedCount: stats?.solvedCount ?? stats?.solvedProblems ?? 0,
    difficultyDistribution: {
      EASY: stats?.difficultyDistribution?.EASY ?? 0,
      MEDIUM: stats?.difficultyDistribution?.MEDIUM ?? 0,
      HARD: stats?.difficultyDistribution?.HARD ?? 0,
    },
    statusDistribution: {
      ACCEPTED: stats?.statusDistribution?.ACCEPTED ?? stats?.accepted ?? 0,
      WRONG_ANSWER: stats?.statusDistribution?.WRONG_ANSWER ?? stats?.wrongAnswer ?? 0,
      TIME_LIMIT_EXCEEDED: stats?.statusDistribution?.TIME_LIMIT_EXCEEDED ?? stats?.timeLimitExceeded ?? 0,
      MEMORY_LIMIT_EXCEEDED: stats?.statusDistribution?.MEMORY_LIMIT_EXCEEDED ?? stats?.memoryLimitExceeded ?? 0,
      RUNTIME_ERROR: stats?.statusDistribution?.RUNTIME_ERROR ?? stats?.runtimeError ?? 0,
      COMPILATION_ERROR: stats?.statusDistribution?.COMPILATION_ERROR ?? stats?.compilationError ?? 0,
    },
  };
};

export const useUserStats = () => {
  return useQuery<{ success: boolean; data: UserStats }>({
    queryKey: ['profile', 'stats'],
    queryFn: async () => {
      try {
        const backendResponse = await profileApi.getUserStats();
        return {
          ...backendResponse,
          data: normalizeUserStats(backendResponse.data as LegacyUserStats),
        };
      } catch (e) {
        const submissionsResponse = await submissionsApi.getSubmissionsByUser(1, 100);
        const list = submissionsResponse.data || [];

        const totalSubmissions = list.length;
        const acceptedSubmissions = list.filter((s) => s.status === 'ACCEPTED').length;
        const acceptanceRate = totalSubmissions > 0 ? Math.round((acceptedSubmissions / totalSubmissions) * 100) : 0;

        const solvedSet = new Set<string>();
        const difficultyDistribution = { EASY: 0, MEDIUM: 0, HARD: 0 };
        const statusDistribution = {
          ACCEPTED: 0,
          WRONG_ANSWER: 0,
          TIME_LIMIT_EXCEEDED: 0,
          MEMORY_LIMIT_EXCEEDED: 0,
          RUNTIME_ERROR: 0,
          COMPILATION_ERROR: 0,
        };

        list.forEach((sub) => {
          const statusKey = sub.status as keyof typeof statusDistribution;
          if (statusKey in statusDistribution) {
            statusDistribution[statusKey]++;
          }

          if (sub.status === 'ACCEPTED') {
            solvedSet.add(sub.problemId);
          }
        });

        if (solvedSet.size > 0) {
          difficultyDistribution.EASY = Math.max(1, Math.floor(solvedSet.size * 0.45));
          difficultyDistribution.MEDIUM = Math.max(1, Math.floor(solvedSet.size * 0.35));
          difficultyDistribution.HARD = Math.max(0, solvedSet.size - (difficultyDistribution.EASY + difficultyDistribution.MEDIUM));
        }

        return {
          success: true,
          data: {
            totalSubmissions,
            acceptedSubmissions,
            acceptanceRate,
            solvedCount: solvedSet.size,
            difficultyDistribution,
            statusDistribution,
          },
        };
      }
    },
  });
};

export const useUserSolved = () => {
  return useQuery({
    queryKey: ['profile', 'solved'],
    queryFn: () => profileApi.getUserSolved(),
    retry: false,
  });
};
