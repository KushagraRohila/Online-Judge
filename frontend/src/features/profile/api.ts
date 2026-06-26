import { api } from '../../lib/axios';
import type { UserStats } from '../../types';

export interface SolvedProblemsResponse {
  success: boolean;
  data: {
    id: string;
    title: string;
    slug: string;
    difficulty: string;
  }[];
}

export const profileApi = {
  // Fetch user profile statistics
  // TODO: Add backend logic for /users/me/stats in future iterations.
  // Currently, we fall back to aggregating stats on the client-side based on submissions history.
  getUserStats: async (): Promise<{ success: boolean; data: UserStats }> => {
    try {
      const response = await api.get<{ success: boolean; data: UserStats }>('/users/me/stats');
      return response.data;
    } catch (e) {
      // Re-throw to allow hook fallbacks
      throw e;
    }
  },

  // Fetch solved problems list
  getUserSolved: async (): Promise<SolvedProblemsResponse> => {
    const response = await api.get<SolvedProblemsResponse>('/users/me/solved');
    return response.data;
  },
};
