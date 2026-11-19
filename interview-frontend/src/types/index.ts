export interface Candidate {
  id: number;
  name: string;
  email: string;
  phone: string;
  position: string;
  resumeUrl: string;
  appliedDate: string;
  status: 'New' | 'Screening' | 'Interview' | 'Offer' | 'Hired' | 'Rejected';
  interviewCount: number;
}

export interface Interviewer {
  id: number;
  name: string;
  email: string;
  department: string;
  designation: string;
  isActive: boolean;
  interviewCount: number;
}

export interface Interview {
  id: number;
  candidateId: number;
  candidateName: string;
  candidatePosition: string;
  interviewerId: number;
  interviewerName: string;
  interviewerDepartment: string;
  scheduledAt: string;
  type: 'Technical' | 'HR' | 'Cultural' | 'Final';
  mode: 'Online' | 'In-Person';
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'No-Show';
  rating?: number;
  feedback?: string;
  meetingLink?: string;
  createdAt: string;
}

export interface JobPosition {
  id: number;
  title: string;
  department: string;
  description: string;
  location: string;
  type: string;
  openings: number;
  isActive: boolean;
  postedDate: string;
}

export interface DashboardStats {
  totalCandidates: number;
  totalInterviews: number;
  scheduledToday: number;
  hiredThisMonth: number;
  openPositions: number;
  pendingFeedback: number;
  candidatesByStatus: Record<string, number>;
  interviewsByType: Record<string, number>;
  upcomingInterviews: UpcomingInterview[];
  recentActivities: RecentActivity[];
}

export interface UpcomingInterview {
  id: number;
  candidateName: string;
  position: string;
  interviewerName: string;
  scheduledAt: string;
  type: string;
  mode: string;
}

export interface RecentActivity {
  title: string;
  description: string;
  icon: string;
  color: string;
  time: string;
}
