export enum UserRole {
  ADMIN = 'CANDIDATE', // For backwards compatibility if needed, but we use CANDIDATE now
  CANDIDATE = 'CANDIDATE',
  LEADER = 'LEADER',
  SUBLEADER = 'SUBLEADER',
  VOTER = 'VOTER'
}

export interface User {
  id: string;
  name: string;
  document: string;
  role: UserRole;
  force?: string;
  parentId: string | null;
  phone: string;
  address: string;
  occupation: string;
  skills?: string[];
  notes?: string;
  avatarUrl?: string;
  password?: string;
  createdAt: string;
}

export interface Goal {
  userId: string;
  targetVoters: number;
  targetSubleaders: number;
  period: 'MONTHLY' | 'WEEKLY';
  startDate: string;
  lastUpdated: string;
}

export interface GoalProgress {
  voters: { current: number; target: number; percentage: number };
  subleaders: { current: number; target: number; percentage: number };
}

export interface DashboardStats {
  totalVoters: number;
  totalLeaders: number;
  totalSubLeaders: number;
  totalNetwork: number;
  byForce: { name: string; value: number; fill: string }[];
  recentGrowth: { day: string; count: number }[];
  goalProgress?: GoalProgress;
}