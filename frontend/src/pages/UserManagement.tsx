import React, { useEffect, useState } from 'react';
import { userAPI } from '../services/api';
import './UserManagement.css';

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [userType, setUserType] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [suspendReason, setSuspendReason] = useState('');

  const limit = 20;

  useEffect(() => {
    loadUsers();
  }, [page, search, status, userType]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getUsers(page, limit, search, status, userType);
      setUsers(response.data.data);
      setTotal(response.data.total);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSuspendUser = async () => {
    if (!selectedUser) return;
    try {
      await userAPI.suspendUser(selectedUser.id, suspendReason);
      setShowModal(false);
      setSuspendReason('');
      loadUsers();
    } catch (error) {
      console.error('Failed to suspend user:', error);
    }
  };

  const handleUnsuspendUser = async (userId: string) => {
    try {
      await userAPI.unsuspendUser(userId);
      loadUsers();
    } catch (error) {
      console.error('Failed to unsuspend user:', error);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await userAPI.deleteUser(userId);
        loadUsers();
      } catch (error) {
        console.error('Failed to delete user:', error);
      }
    }
  };

  const viewUserDetails = (user: any) => {
    setSelectedUser(user);
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="user-management-container">
      <div className="management-header">
        <h1>User Management</h1>
        <p>Manage students and parents</p>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="search-input"
        />

        <select
          value={userType}
          onChange={(e) => {
            setUserType(e.target.value);
            setPage(1);
          }}
          className="filter-select"
        >
          <option value="">All Types</option>
          <option value="student">Students</option>
          <option value="parent">Parents</option>
        </select>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="filter-select"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="users-table-container">
        {loading ? (
          <div className="loading">Loading users...</div>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Type</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className={user.account_suspended ? 'suspended-row' : ''}>
                  <td>{user.firstName} {user.lastName}</td>
                  <td>{user.email}</td>
                  <td><span className="badge badge-type">{user.userType}</span></td>
                  <td>
                    <span className={`badge badge-status ${user.status.toLowerCase()}`}>
                      {user.status}
                    </span>
                  </td>
                  <td>{new Date(user.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => viewUserDetails(user)}
                        className="btn btn-small btn-info"
                      >
                        View
                      </button>
                      {!user.account_suspended ? (
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowModal(true);
                          }}
                          className="btn btn-small btn-warning"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUnsuspendUser(user.id)}
                          className="btn btn-small btn-success"
                        >
                          Unsuspend
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="btn btn-small btn-danger"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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

      {/* Suspend Modal */}
      {showModal && selectedUser && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>Suspend User</h2>
              <button onClick={() => setShowModal(false)} className="modal-close">&times;</button>
            </div>
            <div className="modal-body">
              <p>Suspending: <strong>{selectedUser.firstName} {selectedUser.lastName}</strong></p>
              <textarea
                placeholder="Reason for suspension (optional)"
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                className="suspension-reason"
              />
            </div>
            <div className="modal-footer">
              <button onClick={() => setShowModal(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button onClick={handleSuspendUser} className="btn btn-danger">
                Confirm Suspension
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Details Sidebar */}
      {selectedUser && (
        <div className="details-sidebar">
          <div className="sidebar-header">
            <h2>User Details</h2>
            <button onClick={() => setSelectedUser(null)} className="close-btn">&times;</button>
          </div>
          <div className="sidebar-content">
            <div className="detail-item">
              <label>Name:</label>
              <p>{selectedUser.firstName} {selectedUser.lastName}</p>
            </div>
            <div className="detail-item">
              <label>Email:</label>
              <p>{selectedUser.email}</p>
            </div>
            <div className="detail-item">
              <label>Type:</label>
              <p>{selectedUser.userType}</p>
            </div>
            <div className="detail-item">
              <label>School:</label>
              <p>{selectedUser.schoolName || 'N/A'}</p>
            </div>
            <div className="detail-item">
              <label>Status:</label>
              <p>{selectedUser.status}</p>
            </div>
            <div className="detail-item">
              <label>Created:</label>
              <p>{new Date(selectedUser.created_at).toLocaleDateString()}</p>
            </div>
            {selectedUser.suspension_reason && (
              <div className="detail-item">
                <label>Suspension Reason:</label>
                <p>{selectedUser.suspension_reason}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
