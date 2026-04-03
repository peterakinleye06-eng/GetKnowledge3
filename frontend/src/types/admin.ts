export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'super_admin' | 'moderator';
  status: 'active' | 'inactive';
  lastLogin?: string;
  createdAt: string;
}

export interface DashboardMetrics {
  totalUsers: number;
  activeSessions: number;
  totalQuestionsAnswered: number;
  totalRevenue: number;
  activeSubscriptions: number;
  newSignupsThisMonth: number;
  averageSessionDuration: number;
  platformAccuracy: number;
}
