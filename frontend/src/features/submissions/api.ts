import { api } from '../../lib/axios';
import type { Submission, Language } from '../../types';

export interface CreateSubmissionResponse {
  success: boolean;
  message: string;
  data: Submission;
}

export interface SubmissionsListResponse {
  success: boolean;
  data: Submission[];
}

export interface SubmissionDetailResponse {
  success: boolean;
  data: Submission;
}

export const submissionsApi = {
  createSubmission: async (problemId: string, language: Language, code: string): Promise<CreateSubmissionResponse> => {
    const response = await api.post<CreateSubmissionResponse>(`/submissions/problem/${problemId}`, {
      language,
      code,
    });
    return response.data;
  },

  getSubmissionsByUser: async (page = 1, limit = 10): Promise<SubmissionsListResponse> => {
    const response = await api.get<SubmissionsListResponse>('/submissions/user', {
      params: { page, limit },
    });
    return response.data;
  },

  getSubmissionById: async (id: string): Promise<SubmissionDetailResponse> => {
    const response = await api.get<SubmissionDetailResponse>(`/submissions/${id}`);
    return response.data;
  },

  getSubmissionsByUserAndProblem: async (problemId: string, page = 1, limit = 10): Promise<SubmissionsListResponse> => {
    const response = await api.get<SubmissionsListResponse>(`/submissions/problem/${problemId}/user`, {
      params: { page, limit },
    });
    return response.data;
  },

  getSubmissionsByProblem: async (problemId: string, page = 1, limit = 10): Promise<SubmissionsListResponse> => {
    const response = await api.get<SubmissionsListResponse>(`/submissions/problem/${problemId}`, {
      params: { page, limit },
    });
    return response.data;
  },
};
export default submissionsApi;
