import api from './client';
import type { Interview } from '../types';

export const getInterviews = (status?: string, candidateId?: number) => {
  const params: Record<string, string | number> = {};
  if (status) params.status = status;
  if (candidateId) params.candidateId = candidateId;
  return api.get<Interview[]>('/interviews', { params });
};

export const getInterviewById = (id: number) =>
  api.get<Interview>(`/interviews/${id}`);

export const createInterview = (data: {
  candidateId: number;
  interviewerId: number;
  scheduledAt: string;
  type: string;
  mode: string;
  meetingLink?: string;
}) => api.post<Interview>('/interviews', data);

export const updateInterview = (id: number, data: Partial<Interview>) =>
  api.put(`/interviews/${id}`, data);

export const deleteInterview = (id: number) =>
  api.delete(`/interviews/${id}`);
