import React, { useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAdminStore } from '../store/adminStore';
import { Sidebar } from './Sidebar';
import './AdminLayout.css';

export const AdminLayout: React.FC = () => {
  const isAuthenticated = useAdminStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="admin-layout">
      <Sidebar />
      <main className="admin-main-content">
        <Outlet />
      </main>
    </div>
  );
};
