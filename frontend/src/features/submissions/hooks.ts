import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { submissionsApi } from './api';
import type { Language } from '../../types';

export const useCreateSubmission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ problemId, language, code }: { problemId: string; language: Language; code: string }) =>
      submissionsApi.createSubmission(problemId, language, code),
    onSuccess: (_, variables) => {
      // Invalidate submissions cache
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      queryClient.invalidateQueries({ queryKey: ['submissions', 'problem', variables.problemId] });
    },
  });
};

export const useUserSubmissions = (page = 1, limit = 20) => {
  return useQuery({
    queryKey: ['submissions', 'user', page, limit],
    queryFn: () => submissionsApi.getSubmissionsByUser(page, limit),
    placeholderData: (previousData) => previousData,
  });
};

export const useSubmissionDetails = (id: string) => {
  return useQuery({
    queryKey: ['submission', id],
    queryFn: () => submissionsApi.getSubmissionById(id),
    enabled: !!id,
    refetchInterval: (query) => {
      // Access response data safely
      const status = query?.state?.data?.data?.status;
      if (status === 'PENDING' || status === 'RUNNING') {
        return 1000; // Poll every 1000ms (1s)
      }
      return false; // Disable polling for terminal status
    },
  });
};

export const useProblemSubmissions = (problemId: string, page = 1, limit = 10) => {
  return useQuery({
    queryKey: ['submissions', 'problem', problemId, page, limit],
    queryFn: () => submissionsApi.getSubmissionsByUserAndProblem(problemId, page, limit),
    enabled: !!problemId,
  });
};
