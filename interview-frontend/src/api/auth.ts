import api from './client';

export interface AuthUser {
  token: string;
  role: 'Admin' | 'Interviewer' | 'Candidate';
  name: string;
  email: string;
  userId: number;
  linkedId?: number | null;
}

export const login = (email: string, password: string) =>
  api.post<AuthUser>('/auth/login', { email, password });

export const registerCandidate = (data: {
  name: string; email: string; password: string;
  phone?: string; position?: string;
}) => api.post<AuthUser>('/auth/register/candidate', data);

export const getMe = () =>
  api.get<AuthUser>('/auth/me');
