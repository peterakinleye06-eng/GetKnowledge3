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

export interface AdminAuthRequest {
  email: string;
  password: string;
}

export interface AdminAuthResponse {
  admin: AdminUser;
  token: string;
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

export interface UserStats {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: string;
  status: string;
  totalSessions: number;
  overallAccuracy: number;
  totalQuestionsPracticed: number;
  subscription: string;
  lastActive: string;
  createdAt: string;
}

export interface AnalyticsData {
  period: string;
  metricName: string;
  value: number;
}

export interface PerformanceBySubject {
  subject: string;
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
  students: number;
}

export interface RevenueSummary {
  period: string;
  totalRevenue: number;
  newSubscriptions: number;
  cancelledSubscriptions: number;
  renewedSubscriptions: number;
}

export interface AdminLog {
  id: string;
  adminId: string;
  action: string;
  entityType: string;
  entityId: string;
  changes: any;
  ipAddress: string;
  createdAt: string;
}
