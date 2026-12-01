import api from './client';

export const getHiringFunnel = () => api.get<{ stage: string; count: number }[]>('/analytics/hiring-funnel');
export const getWeeklyApplications = () => api.get<{ week: string; applications: number; hired: number }[]>('/analytics/weekly-applications');
export const getByDepartment = () => api.get<{ department: string; openings: number; applications: number; hired: number }[]>('/analytics/by-department');
export const getInterviewOutcomes = () => api.get<{ status: string; count: number }[]>('/analytics/interview-outcomes');
export const getAvgTimeToHire = () => api.get<{ avgDays: number; totalHired: number }>('/analytics/avg-time-to-hire');
export const getTopPositions = () => api.get<{ position: string; count: number }[]>('/analytics/top-positions');
