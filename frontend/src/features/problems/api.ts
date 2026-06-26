import { api } from '../../lib/axios';
import type { Problem } from '../../types';

export interface ProblemsResponse {
  success: boolean;
  page: number;
  limit: number;
  data: Problem[];
}

export interface ProblemDetailResponse {
  success: boolean;
  data: Problem;
}

export const problemsApi = {
  // Fetch all problems (supports backend pagination, with local fallback for filters)
  getAllProblems: async (page = 1, limit = 50): Promise<ProblemsResponse> => {
    const response = await api.get<ProblemsResponse>('/problems', {
      params: { page, limit },
    });
    return response.data;
  },

  // Fetch problem by ID
  // TODO: The backend route is router.get("/:id", controller.getProblemById)
  // If the user navigates by slug, we either query by slug (if backend route changes)
  // or fetch all problems and find by slug. We support fetching by ID directly here.
  getProblemById: async (id: string): Promise<ProblemDetailResponse> => {
    const response = await api.get<ProblemDetailResponse>(`/problems/${id}`);
    return response.data;
  },
};
