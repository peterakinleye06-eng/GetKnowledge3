import { create } from 'zustand';
import { AdminUser, DashboardMetrics } from '../types/admin';

interface AdminStore {
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  setAdmin: (admin: AdminUser) => void;
  setToken: (token: string) => void;
  logout: () => void;
}

export const useAdminStore = create<AdminStore>((set) => ({
  admin: JSON.parse(localStorage.getItem('admin') || 'null'),
  token: localStorage.getItem('adminToken'),
  isAuthenticated: !!localStorage.getItem('adminToken'),
  
  setAdmin: (admin) => {
    localStorage.setItem('admin', JSON.stringify(admin));
    set({ admin });
  },
  
  setToken: (token) => {
    localStorage.setItem('adminToken', token);
    set({ token, isAuthenticated: true });
  },
  
  logout: () => {
    localStorage.removeItem('admin');
    localStorage.removeItem('adminToken');
    set({ admin: null, token: null, isAuthenticated: false });
  },
}));

interface UIStore {
  sidebarOpen: boolean;
  currentPage: string;
  setSidebarOpen: (open: boolean) => void;
  setCurrentPage: (page: string) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  currentPage: 'dashboard',
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setCurrentPage: (page) => set({ currentPage: page }),
}));
