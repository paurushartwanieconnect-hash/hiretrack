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

export interface CodeInterview {
  id: number;
  candidateId: number;
  candidateName: string;
  title: string;
  description?: string;
  language: string;
  starterCode: string;
  solutionCode?: string;
  candidateCode?: string;
  status: 'Pending' | 'InProgress' | 'Completed';
  score?: number;
  notes?: string;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
}

export const LANGUAGE_TEMPLATES: Record<string, { label: string; icon: string; starter: string }> = {
  javascript: {
    label: 'JavaScript',
    icon: 'JS',
    starter: `// JavaScript Solution\nfunction solution() {\n    // Write your code here\n    \n}\n\nconsole.log(solution());`,
  },
  typescript: {
    label: 'TypeScript',
    icon: 'TS',
    starter: `// TypeScript Solution\nfunction solution(): void {\n    // Write your code here\n    \n}\n\nconsole.log(solution());`,
  },
  python: {
    label: 'Python',
    icon: 'PY',
    starter: `# Python Solution\ndef solution():\n    # Write your code here\n    pass\n\nprint(solution())`,
  },
  java: {
    label: 'Java',
    icon: 'JV',
    starter: `// Java Solution\npublic class Solution {\n    public static void main(String[] args) {\n        // Write your code here\n        \n    }\n}`,
  },
  csharp: {
    label: 'C#',
    icon: 'C#',
    starter: `// C# Solution\nusing System;\n\nclass Solution {\n    static void Main(string[] args) {\n        // Write your code here\n        \n    }\n}`,
  },
  cpp: {
    label: 'C++',
    icon: 'C+',
    starter: `// C++ Solution\n#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your code here\n    \n    return 0;\n}`,
  },
};
