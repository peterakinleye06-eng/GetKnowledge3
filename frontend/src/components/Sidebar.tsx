import React from 'react';
import { useUIStore } from '../store/adminStore';
import { useNavigate } from 'react-router-dom';
import { useAdminStore } from '../store/adminStore';
import './Sidebar.css';

export const Sidebar: React.FC = () => {
  const { sidebarOpen, setSidebarOpen, currentPage, setCurrentPage } = useUIStore();
  const admin = useAdminStore((state) => state.admin);
  const logout = useAdminStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'users', label: 'User Management', icon: '👥' },
    { id: 'content', label: 'Content Management', icon: '📚' },
    { id: 'revenue', label: 'Revenue', icon: '💰' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <>
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <h2 className="app-title">GetKnowledge</h2>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="toggle-btn"
          >
            ☰
          </button>
        </div>

        {sidebarOpen && (
          <>
            <nav className="sidebar-nav">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id);
                    navigate(`/${item.id}`);
                  }}
                  className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="sidebar-footer">
              <div className="admin-info">
                <div className="admin-avatar">
                  {admin?.firstName?.charAt(0)}{admin?.lastName?.charAt(0)}
                </div>
                <div className="admin-details">
                  <p className="admin-name">
                    {admin?.firstName} {admin?.lastName}
                  </p>
                  <p className="admin-role">{admin?.role}</p>
                </div>
              </div>
              <button onClick={handleLogout} className="logout-btn">
                🚪 Logout
              </button>
            </div>
          </>
        )}
      </aside>

      {/* Mobile Toggle */}
      <div className="mobile-header">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="mobile-toggle"
        >
          ☰
        </button>
        <h1 className="mobile-title">GetKnowledge Admin</h1>
      </div>
    </>
  );
};
