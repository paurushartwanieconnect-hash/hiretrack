import api from './client';
import type { CodeInterview } from '../types';

export const getCodeInterviews = () =>
  api.get<CodeInterview[]>('/codeinterviews');

export const getCodeInterviewById = (id: number) =>
  api.get<CodeInterview>(`/codeinterviews/${id}`);

export const createCodeInterview = (data: {
  candidateId: number;
  title: string;
  description?: string;
  language: string;
  starterCode: string;
  solutionCode?: string;
}) => api.post<CodeInterview>('/codeinterviews', data);

export const updateCodeInterview = (id: number, data: {
  candidateCode?: string;
  status?: string;
  score?: number;
  notes?: string;
}) => api.put(`/codeinterviews/${id}`, data);

export const deleteCodeInterview = (id: number) =>
  api.delete(`/codeinterviews/${id}`);
