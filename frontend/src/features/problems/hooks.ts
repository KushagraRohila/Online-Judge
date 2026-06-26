import { useQuery } from '@tanstack/react-query';
import { problemsApi } from './api';

export const useProblems = (page = 1, limit = 100) => {
  return useQuery({
    queryKey: ['problems', page, limit],
    queryFn: () => problemsApi.getAllProblems(page, limit),
    placeholderData: (previousData) => previousData,
  });
};

export const useProblem = (id: string) => {
  return useQuery({
    queryKey: ['problem', id],
    queryFn: () => problemsApi.getProblemById(id),
    enabled: !!id,
  });
};
