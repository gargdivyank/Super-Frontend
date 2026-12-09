import React, { useMemo, useState } from 'react';
import { Routes, Route, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  Users,
  Globe,
  FileText,
  BarChart3,
  LogOut,
  Menu,
  X,
  LineChart,
  Crown,
  ChevronDown,
  Shield
} from 'lucide-react';
import LandingPages from './LandingPages';
import SubAdmins from './SubAdmins';
import AllLeads from './AllLeads';
import DashboardStats from './DashboardStats';
import Analytics from './Analytics';
import SuperAdminProfile from './SuperAdminProfile';
import { hasPermission, PERMISSIONS } from '../../constants/permissions';

const SuperAdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navigation = [
    { name: 'Dashboard', href: '/super-admin', icon: BarChart3, component: DashboardStats, permission: PERMISSIONS.DASHBOARD_VIEW },
    { name: 'Landing Pages', href: '/super-admin/landing-pages', icon: Globe, component: LandingPages, permission: PERMISSIONS.LANDING_PAGES_VIEW },
    { name: 'Sub Admins', href: '/super-admin/sub-admins', icon: Users, component: SubAdmins, permission: PERMISSIONS.SUB_ADMINS_VIEW },
    { name: 'All Leads', href: '/super-admin/leads', icon: FileText, component: AllLeads, permission: PERMISSIONS.LEADS_VIEW },
    { name: 'Analytics', href: '/super-admin/analytics', icon: LineChart, component: Analytics, permission: PERMISSIONS.ANALYTICS_VIEW },
    { name: 'Account & Security', href: '/super-admin/profile', icon: Shield, component: SuperAdminProfile, permission: PERMISSIONS.PROFILE_VIEW },
  ];

  const allowedNavigation = navigation.filter((item) => hasPermission(user, item.permission));
  const firstAllowedPath = useMemo(
    () => allowedNavigation[0]?.href || '/login',
    [allowedNavigation]
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-64 flex-col bg-gradient-to-b from-[#0F172A] via-[#111E3D] to-[#0A1124] text-white relative">
          <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />
          
          {/* Sidebar Header */}
          <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800/60 relative z-10">
            <div className="flex items-center space-x-2.5">
              <img src="/app_icon.png" alt="LeadOrbit Logo" className="h-8 w-8 object-contain" />
              <h1 className="text-lg font-bold text-white tracking-wide">LeadOrbit</h1>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-gray-400 hover:text-white transition-colors duration-150"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 space-y-1.5 px-3 py-4 relative z-10">
            {allowedNavigation.map((item) => {
              const isActive = location.pathname === item.href || 
                (item.href === '/super-admin' && (location.pathname === '/super-admin' || location.pathname === '/super-admin/'));
              
              return (
                <button
                  key={item.name}
                  onClick={() => {
                    navigate(item.href);
                    setSidebarOpen(false);
                  }}
                  className={`group flex w-full items-center px-4 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-gradient-to-r from-blue-600/20 to-indigo-600/20 text-white border border-blue-500/30 shadow-[0_0_15px_rgba(37,99,235,0.06)]' 
                      : 'text-gray-400 hover:text-white hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  <item.icon className={`mr-3 h-5 w-5 transition-colors duration-200 ${isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-white'}`} />
                  {item.name}
                </button>
              );
            })}
          </nav>

          {/* Mobile User Info & Logout Section */}
          <div className="border-t border-slate-800/60 p-4 space-y-3 relative z-10">
            <div className="bg-slate-800/40 border border-slate-700/20 rounded-2xl p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
                    <span className="text-xs font-semibold text-white">
                      {user?.name?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="ml-3 min-w-0">
                  <p className="text-sm font-semibold truncate text-white">{user?.name}</p>
                  <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-start px-4 py-2.5 text-sm font-medium text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/50 border border-transparent hover:border-slate-700/20 transition-all duration-200"
            >
              <LogOut className="mr-3 h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col bg-gradient-to-b from-[#0F172A] via-[#111E3D] to-[#0A1124] text-white relative">
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />
        
        <div className="flex flex-col flex-grow relative z-10">
          {/* Sidebar Header */}
          <div className="flex items-center h-16 px-6 border-b border-slate-800/60">
            <div className="flex items-center space-x-2.5">
              <img src="/app_icon.png" alt="LeadOrbit Logo" className="h-8 w-8 object-contain" />
              <h1 className="text-lg font-bold text-white tracking-wide">LeadOrbit</h1>
            </div>
          </div>

          {/* Sidebar Navigation */}
          <nav className="flex-1 space-y-1.5 px-3 py-6">
            {allowedNavigation.map((item) => {
              const isActive = location.pathname === item.href || 
                (item.href === '/super-admin' && (location.pathname === '/super-admin' || location.pathname === '/super-admin/'));
              
              return (
                <button
                  key={item.name}
                  onClick={() => navigate(item.href)}
                  className={`group flex w-full items-center px-4 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-gradient-to-r from-blue-600/20 to-indigo-600/20 text-white border border-blue-500/30 shadow-[0_0_15px_rgba(37,99,235,0.06)]' 
                      : 'text-gray-400 hover:text-white hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  <item.icon className={`mr-3 h-5 w-5 transition-colors duration-200 ${isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-white'}`} />
                  {item.name}
                </button>
              );
            })}
          </nav>

          {/* User Info & Logout Section */}
          <div className="border-t border-slate-800/60 p-4 space-y-3">
            <div className="bg-slate-800/40 border border-slate-700/20 rounded-2xl p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
                    <span className="text-xs font-semibold text-white">
                      {user?.name?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                </div>
                <div className="ml-3 min-w-0">
                  <p className="text-sm font-semibold truncate text-white">{user?.name}</p>
                  <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-start px-4 py-2.5 text-sm font-medium text-slate-400 hover:text-white rounded-xl hover:bg-slate-800/50 border border-transparent hover:border-slate-700/20 transition-all duration-200"
            >
              <LogOut className="mr-3 h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-100 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          {/* Mobile Menu Button */}
          <button
            type="button"
            className="p-2.5 text-gray-500 lg:hidden rounded-full hover:bg-gray-100 transition"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* Main content area */}
          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6 justify-between items-center">
            <div className="flex flex-1"></div>

              {/* User Info Section */}
              <div className="flex items-center gap-x-4 lg:gap-x-6 font-sans">
                <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200" />
                <button
                  type="button"
                  onClick={() => navigate('/super-admin/profile')}
                  title="Account & Security"
                  className="flex items-center gap-x-3 bg-gray-50 border border-gray-100 hover:bg-gray-100/80 px-3.5 py-1.5 rounded-full cursor-pointer transition-all duration-200"
                >
                  <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-semibold shadow-sm">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <span className="text-sm font-semibold text-gray-700">Welcome, {user?.name}</span>
                </button>
              </div>
          </div>
        </div>

        {/* Page content */}
        <main className="py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Routes>
              <Route
                path="/"
                element={hasPermission(user, PERMISSIONS.DASHBOARD_VIEW) ? <DashboardStats /> : <Navigate to={firstAllowedPath} replace />}
              />
              <Route
                path="/landing-pages"
                element={hasPermission(user, PERMISSIONS.LANDING_PAGES_VIEW) ? <LandingPages /> : <Navigate to={firstAllowedPath} replace />}
              />
              <Route
                path="/sub-admins"
                element={hasPermission(user, PERMISSIONS.SUB_ADMINS_VIEW) ? <SubAdmins /> : <Navigate to={firstAllowedPath} replace />}
              />
              <Route
                path="/leads"
                element={hasPermission(user, PERMISSIONS.LEADS_VIEW) ? <AllLeads /> : <Navigate to={firstAllowedPath} replace />}
              />
              <Route
                path="/analytics"
                element={hasPermission(user, PERMISSIONS.ANALYTICS_VIEW) ? <Analytics /> : <Navigate to={firstAllowedPath} replace />}
              />
              <Route
                path="/profile"
                element={hasPermission(user, PERMISSIONS.PROFILE_VIEW) ? <SuperAdminProfile /> : <Navigate to={firstAllowedPath} replace />}
              />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;