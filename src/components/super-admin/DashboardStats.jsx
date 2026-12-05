import React, { useState, useEffect } from 'react';
import {
  Users,
  Globe,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  Zap,
  Calendar,
  UserPlus,
} from 'lucide-react';
import { superAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const WaveAccent = ({ strokeColor, fillColor }) => (
  <svg
    viewBox="0 0 120 48"
    fill="none"
    aria-hidden="true"
    className="pointer-events-none absolute bottom-0 right-0 h-12 w-28 opacity-80"
  >
    <path
      d="M0 44C22 44 30 22 52 24C74 26 82 10 102 12C112 13 117 8 120 5V48H0V44Z"
      fill={fillColor}
    />
    <path
      d="M0 44C22 44 30 22 52 24C74 26 82 10 102 12C112 13 117 8 120 5"
      stroke={strokeColor}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const DashboardStats = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalLandingPages: 0,
    totalSubAdmins: 0,
    totalLeads: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAllActivity, setShowAllActivity] = useState(false);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await superAdminAPI.getDashboardStats();
      const responseData = response.data.data || response.data;
      const overview = responseData.overview || {};

      setStats({
        totalLandingPages: overview.totalLandingPages || 0,
        totalSubAdmins: overview.totalSubAdmins || 0,
        totalLeads: overview.totalLeads || 0,
        pendingRequests: overview.pendingSubAdmins || 0,
        approvedRequests: overview.approvedSubAdmins || 0,
        rejectedRequests: overview.rejectedSubAdmins || 0,
      });

      setRecentActivities(responseData.recentActivities || []);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  const formatActivityTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '';

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const targetDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const diffDays = Math.round((today - targetDay) / (1000 * 60 * 60 * 24));
    const timePart = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (diffDays === 0) return `Today, ${timePart}`;
    if (diffDays === 1) return `Yesterday, ${timePart}`;
    const datePart = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    return `${datePart}, ${timePart}`;
  };

  const statCards = [
    {
      name: 'Total Landing Pages',
      value: stats.totalLandingPages || 0,
      icon: Globe,
      iconClasses: 'bg-blue-50 text-blue-600 border border-blue-100',
      waveStroke: '#93c5fd',
      waveFill: '#eff6ff',
    },
    {
      name: 'Total Sub Admins',
      value: stats.totalSubAdmins || 0,
      icon: Users,
      iconClasses: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
      waveStroke: '#6ee7b7',
      waveFill: '#ecfdf5',
    },
    {
      name: 'Total Leads',
      value: stats.totalLeads || 0,
      icon: FileText,
      iconClasses: 'bg-purple-50 text-purple-600 border border-purple-100',
      waveStroke: '#c4b5fd',
      waveFill: '#f5f3ff',
    },
    {
      name: 'Pending Sub Admins',
      value: stats.pendingRequests || 0,
      icon: Clock,
      iconClasses: 'bg-amber-50 text-amber-600 border border-amber-100',
      waveStroke: '#fcd34d',
      waveFill: '#fffbeb',
    },
    {
      name: 'Approved Sub Admins',
      value: stats.approvedRequests || 0,
      icon: CheckCircle,
      iconClasses: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
      waveStroke: '#6ee7b7',
      waveFill: '#ecfdf5',
    },
    {
      name: 'Rejected Sub Admins',
      value: stats.rejectedRequests || 0,
      icon: XCircle,
      iconClasses: 'bg-rose-50 text-rose-600 border border-rose-100',
      waveStroke: '#fda4af',
      waveFill: '#fff1f2',
    },
  ];

  const quickActions = [
    {
      title: 'Add Landing Page',
      subtitle: 'Create a new landing page',
      icon: Globe,
      href: '/super-admin/landing-pages',
      gradient: 'from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700',
    },
    {
      title: 'Create Sub Admin',
      subtitle: 'Add a new sub admin',
      icon: Users,
      href: '/super-admin/sub-admins',
      gradient: 'from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700',
    },
    {
      title: 'View All Leads',
      subtitle: 'View and manage leads',
      icon: FileText,
      href: '/super-admin/leads',
      gradient: 'from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700',
    },
    {
      title: 'Review Requests',
      subtitle: 'Approve or reject requests',
      icon: Clock,
      href: '/super-admin/sub-admins',
      gradient: 'from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600',
    },
  ];

  const visibleActivities = showAllActivity
    ? recentActivities
    : recentActivities.slice(0, 5);

  const renderDescriptionWithStatus = (desc) => {
    if (!desc) return null;
    if (/Status:\s*approved|status\s*approved/i.test(desc)) {
      const prefix = desc.split(/Status:\s*approved|status\s*approved/i)[0];
      return (
        <span>
          {prefix}Status:{' '}
          <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[11px] border border-emerald-200/80">
            approved
          </span>
        </span>
      );
    }
    if (/Status:\s*pending|status\s*pending/i.test(desc)) {
      const prefix = desc.split(/Status:\s*pending|status\s*pending/i)[0];
      return (
        <span>
          {prefix}Status:{' '}
          <span className="font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full text-[11px] border border-amber-200/80">
            pending
          </span>
        </span>
      );
    }
    if (/Status:\s*rejected|status\s*rejected/i.test(desc)) {
      const prefix = desc.split(/Status:\s*rejected|status\s*rejected/i)[0];
      return (
        <span>
          {prefix}Status:{' '}
          <span className="font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full text-[11px] border border-rose-200/80">
            rejected
          </span>
        </span>
      );
    }
    return desc;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <span className="h-6 w-1 rounded-full bg-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Dashboard Overview
          </h1>
        </div>
        <p className="mt-1 text-sm text-gray-500 pl-4">
          A quick overview of your LeadOrbit system, performance, and recent activity.
        </p>
      </div>

      {/* 6 KPI Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <div
            key={stat.name}
            className="relative overflow-hidden bg-white rounded-2xl border border-gray-200/90 hover:shadow-md transition-all duration-200 p-4 flex items-center gap-4 shadow-sm"
          >
            <div
              className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 relative z-10 ${stat.iconClasses}`}
            >
              <stat.icon className="h-5 w-5" />
            </div>
            <div className="flex flex-col min-w-0 relative z-10">
              <span className="text-xs font-medium text-gray-500 truncate">
                {stat.name}
              </span>
              <span className="text-2xl font-bold text-gray-900 mt-0.5 leading-tight">
                {(stat.value || 0).toLocaleString()}
              </span>
            </div>
            <WaveAccent strokeColor={stat.waveStroke} fillColor={stat.waveFill} />
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-gray-200/90 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5 mb-5">
          <div className="h-8 w-8 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <Zap className="h-4 w-4" />
          </div>
          <h3 className="text-base font-bold text-gray-900">Quick Actions</h3>
          <span className="hidden sm:inline-block text-gray-300">|</span>
          <p className="text-xs text-gray-500">
            Common tasks to manage your platform efficiently.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <button
              key={action.title}
              type="button"
              onClick={() => navigate(action.href)}
              className={`group flex items-center justify-between p-3.5 rounded-xl text-white bg-gradient-to-r shadow-sm hover:shadow-md transition-all duration-200 text-left ${action.gradient}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-10 w-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="font-semibold text-sm leading-tight truncate">
                    {action.title}
                  </div>
                  <div className="text-[11px] text-white/80 truncate mt-0.5">
                    {action.subtitle}
                  </div>
                </div>
              </div>
              <div className="h-7 w-7 rounded-full bg-white/20 flex items-center justify-center shrink-0 ml-2 group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="h-4 w-4 text-white" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl border border-gray-200/90 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
              <Clock className="h-4 w-4" />
            </div>
            <h3 className="text-base font-bold text-gray-900">Recent Activity</h3>
            <span className="hidden sm:inline-block text-gray-300">|</span>
            <p className="text-xs text-gray-500">
              A timeline of the latest actions and updates in your system.
            </p>
          </div>

          {recentActivities.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (recentActivities.length > 5) {
                  setShowAllActivity((prev) => !prev);
                } else {
                  navigate('/super-admin/leads');
                }
              }}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-medium text-gray-700 transition-colors"
            >
              <span>
                {recentActivities.length > 5 && showAllActivity
                  ? 'Show Less'
                  : 'View All Activity'}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-gray-400" />
            </button>
          )}
        </div>

        {recentActivities.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-6">
            No recent activity found.
          </p>
        ) : (
          <div
            className={`relative pl-4 space-y-3 ${
              showAllActivity ? 'max-h-[400px] overflow-y-auto pr-2' : ''
            }`}
          >
            {/* Vertical timeline line */}
            <div
              className="absolute left-[7px] top-4 bottom-4 w-px bg-gray-200"
              aria-hidden="true"
            />

            {visibleActivities.map((activity) => {
              const IconComponent =
                {
                  FileText: FileText,
                  Clock: UserPlus,
                  Users: Users,
                  Globe: Globe,
                  CheckCircle: CheckCircle,
                }[activity.icon] || FileText;

              const colorStyle =
                {
                  purple: {
                    badge: 'bg-purple-50 text-purple-600 border-purple-100',
                    dot: 'bg-purple-500',
                  },
                  green: {
                    badge: 'bg-emerald-50 text-emerald-600 border-emerald-100',
                    dot: 'bg-emerald-500',
                  },
                  blue: {
                    badge: 'bg-blue-50 text-blue-600 border-blue-100',
                    dot: 'bg-blue-500',
                  },
                  yellow: {
                    badge: 'bg-amber-50 text-amber-600 border-amber-100',
                    dot: 'bg-amber-500',
                  },
                  red: {
                    badge: 'bg-rose-50 text-rose-600 border-rose-100',
                    dot: 'bg-rose-500',
                  },
                }[activity.color] || {
                  badge: 'bg-gray-50 text-gray-600 border-gray-200',
                  dot: 'bg-gray-400',
                };

              return (
                <div
                  key={activity.id}
                  className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-slate-50/70 hover:bg-slate-50 border border-slate-100 px-4 py-3 transition-colors"
                >
                  {/* Timeline dot */}
                  <span
                    className={`absolute -left-[13px] top-5 sm:top-1/2 sm:-translate-y-1/2 h-2.5 w-2.5 rounded-full ring-4 ring-white ${colorStyle.dot}`}
                    aria-hidden="true"
                  />

                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div
                      className={`h-9 w-9 rounded-lg border flex items-center justify-center shrink-0 ${colorStyle.badge}`}
                    >
                      <IconComponent className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 leading-tight">
                        {activity.title}
                      </p>
                      <div className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                        {renderDescriptionWithStatus(activity.description)}
                      </div>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 self-start sm:self-center px-2.5 py-1 rounded-lg bg-white border border-gray-200/80 text-xs text-gray-500 whitespace-nowrap shrink-0">
                    <Calendar className="h-3.5 w-3.5 text-gray-400" />
                    <span>{formatActivityTime(activity.time)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardStats;
