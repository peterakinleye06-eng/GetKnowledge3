import React, { useEffect, useState } from 'react';
import { dashboardAPI } from '../services/api';
import { DashboardMetrics } from '../types/admin';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './Dashboard.css';

export const Dashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [analyticsData, setAnalyticsData] = useState<any[]>([]);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [topPerformers, setTopPerformers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      const [metricsRes, analyticsRes, performanceRes, performersRes] = await Promise.all([
        dashboardAPI.getMetrics(),
        dashboardAPI.getAnalytics(30, 'sessions'),
        dashboardAPI.getPerformanceBySubject(),
        dashboardAPI.getTopPerformers(5),
      ]);

      setMetrics(metricsRes.data);
      setAnalyticsData(analyticsRes.data);
      setPerformanceData(performanceRes.data);
      setTopPerformers(performersRes.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load metrics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe'];

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Dashboard Overview</h1>
        <button onClick={loadMetrics} className="refresh-button">
          Refresh
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Total Users</h3>
          <p className="metric-value">{metrics?.totalUsers.toLocaleString()}</p>
          <span className="metric-label">Active accounts</span>
        </div>
        <div className="metric-card">
          <h3>Active Sessions</h3>
          <p className="metric-value">{metrics?.activeSessions}</p>
          <span className="metric-label">Last 24 hours</span>
        </div>
        <div className="metric-card">
          <h3>Questions Answered</h3>
          <p className="metric-value">{metrics?.totalQuestionsAnswered.toLocaleString()}</p>
          <span className="metric-label">Total</span>
        </div>
        <div className="metric-card">
          <h3>Platform Accuracy</h3>
          <p className="metric-value">{metrics?.platformAccuracy.toFixed(2)}%</p>
          <span className="metric-label">Overall</span>
        </div>
        <div className="metric-card">
          <h3>Active Subscriptions</h3>
          <p className="metric-value">{metrics?.activeSubscriptions}</p>
          <span className="metric-label">Current</span>
        </div>
        <div className="metric-card">
          <h3>Total Revenue</h3>
          <p className="metric-value">₦{metrics?.totalRevenue.toLocaleString()}</p>
          <span className="metric-label">All time</span>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-section">
        <div className="chart-container">
          <h2>Sessions Over Time</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analyticsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#667eea" name="Sessions" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h2>Performance by Subject</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="subject" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="accuracy" fill="#667eea" name="Accuracy (%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Performers */}
      <div className="top-performers-section">
        <h2>Top Performing Students</h2>
        <div className="performers-table">
          <table>
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Email</th>
                <th>Sessions</th>
                <th>Accuracy</th>
                <th>Correct Answers</th>
              </tr>
            </thead>
            <tbody>
              {topPerformers.map((performer, idx) => (
                <tr key={idx}>
                  <td>{performer.firstName} {performer.lastName}</td>
                  <td>{performer.email}</td>
                  <td>{performer.total_sessions}</td>
                  <td>{performer.avg_accuracy}%</td>
                  <td>{performer.total_correct_answers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
