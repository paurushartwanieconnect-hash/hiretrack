import api from './client';
import type { Candidate } from '../types';

export const getCandidates = (status?: string, search?: string) => {
  const params: Record<string, string> = {};
  if (status) params.status = status;
  if (search) params.search = search;
  return api.get<Candidate[]>('/candidates', { params });
};

export const getCandidateById = (id: number) =>
  api.get<Candidate>(`/candidates/${id}`);

export const createCandidate = (data: Omit<Candidate, 'id' | 'appliedDate' | 'status' | 'interviewCount'>) =>
  api.post<Candidate>('/candidates', data);

export const updateCandidate = (id: number, data: Partial<Candidate>) =>
  api.put(`/candidates/${id}`, data);

export const updateCandidateStatus = (id: number, status: string) =>
  api.patch(`/candidates/${id}/status`, JSON.stringify(status));

export const deleteCandidate = (id: number) =>
  api.delete(`/candidates/${id}`);
