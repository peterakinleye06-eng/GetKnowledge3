import React, { useEffect, useState } from 'react';
import { revenueAPI, subscriptionAPI } from '../services/api';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './Revenue.css';

export const Revenue: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [period, setPeriod] = useState('month');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const limit = 20;

  useEffect(() => {
    loadRevenue();
  }, [period]);

  useEffect(() => {
    loadSubscriptions();
  }, [page]);

  const loadRevenue = async () => {
    try {
      setLoading(true);
      const [metricsRes, overTimeRes] = await Promise.all([
        revenueAPI.getMetrics(period),
        revenueAPI.getOverTime(30),
      ]);
      setMetrics(metricsRes.data);
      setRevenueData(overTimeRes.data);
    } catch (error) {
      console.error('Failed to load revenue data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSubscriptions = async () => {
    try {
      const response = await subscriptionAPI.getSubscriptions(page, limit);
      setSubscriptions(response.data.data);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Failed to load subscriptions:', error);
    }
  };

  const handleCancelSubscription = async (subscriptionId: string) => {
    if (window.confirm('Cancel this subscription?')) {
      try {
        await subscriptionAPI.cancelSubscription(subscriptionId);
        loadSubscriptions();
      } catch (error) {
        console.error('Failed to cancel subscription:', error);
      }
    }
  };

  const handleRenewSubscription = async (subscriptionId: string) => {
    try {
      await subscriptionAPI.renewSubscription(subscriptionId);
      loadSubscriptions();
    } catch (error) {
      console.error('Failed to renew subscription:', error);
    }
  };

  const totalPages = Math.ceil(total / limit);

  if (loading) {
    return <div className="loading">Loading revenue data...</div>;
  }

  return (
    <div className="revenue-container">
      <div className="management-header">
        <h1>Revenue & Subscriptions</h1>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="period-select"
        >
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="year">This Year</option>
        </select>
      </div>

      {/* Revenue Metrics */}
      <div className="metrics-grid">
        <div className="metric-card">
          <h3>Total Revenue</h3>
          <p className="metric-value">₦{metrics?.totalRevenue?.toLocaleString()}</p>
        </div>
        <div className="metric-card">
          <h3>Active Subscriptions</h3>
          <p className="metric-value">{metrics?.activeSubscriptions}</p>
        </div>
        <div className="metric-card">
          <h3>New Subscriptions</h3>
          <p className="metric-value">{metrics?.newSubscriptions}</p>
        </div>
        <div className="metric-card">
          <h3>Cancelled</h3>
          <p className="metric-value">{metrics?.cancelledSubscriptions}</p>
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="chart-container">
        <h2>Revenue Over Time</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="revenue" stroke="#667eea" name="Revenue (₦)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Revenue by Plan */}
      {metrics?.revenueByPlan && (
        <div className="chart-container">
          <h2>Revenue by Plan</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={metrics.revenueByPlan}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="planType" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="revenue" fill="#667eea" name="Revenue (₦)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Subscriptions Table */}
      <div className="subscriptions-section">
        <h2>Recent Subscriptions</h2>
        <div className="table-container">
          <table className="subscriptions-table">
            <thead>
              <tr>
                <th>User Email</th>
                <th>Plan</th>
                <th>Price</th>
                <th>Status</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((sub) => (
                <tr key={sub.id}>
                  <td>{sub.email}</td>
                  <td>{sub.planType}</td>
                  <td>₦{sub.price.toLocaleString()}</td>
                  <td>
                    <span className={`badge status-${sub.status.toLowerCase()}`}>
                      {sub.status}
                    </span>
                  </td>
                  <td>{new Date(sub.startDate).toLocaleDateString()}</td>
                  <td>{sub.endDate ? new Date(sub.endDate).toLocaleDateString() : 'N/A'}</td>
                  <td>
                    {sub.status === 'active' ? (
                      <>
                        <button
                          onClick={() => handleRenewSubscription(sub.id)}
                          className="btn btn-small btn-success"
                        >
                          Renew
                        </button>
                        <button
                          onClick={() => handleCancelSubscription(sub.id)}
                          className="btn btn-small btn-danger"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <span className="text-muted">No actions</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page === 1}
          className="pagination-btn"
        >
          Previous
        </button>
        <span className="pagination-info">
          Page {page} of {totalPages} (Total: {total})
        </span>
        <button
          onClick={() => setPage(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="pagination-btn"
        >
          Next
        </button>
      </div>
    </div>
  );
};
