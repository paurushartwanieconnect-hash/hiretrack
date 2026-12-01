import api from './client';
import type { Interviewer } from '../types';

export const getInterviewers = () =>
  api.get<Interviewer[]>('/interviewers');
