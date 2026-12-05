import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  TrendingUp,
  Users,
  Globe,
  Award,
  Zap,
  User,
  BarChart2,
  ChevronRight,
  Clock,
  Link2,
  Copy,
  Check,
  UserPlus,
} from 'lucide-react';
import { subAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { hasPermission, PERMISSIONS } from '../../constants/permissions';

const WaveAccent = ({ strokeColor, fillColor }) => (
  <svg
    viewBox="0 0 120 48"
    fill="none"
    aria-hidden="true"
    className="pointer-events-none absolute bottom-0 right-0 h-12 w-28 opacity-75"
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

const SubAdminStats = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalLeads: 0,
    newLeads: 0,
    convertedLeads: 0,
    qualifiedLeads: 0,
    landingPage: null,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [urlCopied, setUrlCopied] = useState(false);
  const [showAllActivity, setShowAllActivity] = useState(false);
  const copyTimeoutRef = useRef(null);

  useEffect(() => {
    fetchDashboardStats();
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const [statsResponse, landingPageResponse] = await Promise.all([
        subAdminAPI.getDashboardStats(),
        subAdminAPI.getLandingPage(),
      ]);

      const statsData = statsResponse.data.data || statsResponse.data;
      const landingPageData = landingPageResponse.data.data || landingPageResponse.data;
      const overviewData = statsData.overview || statsData;

      setStats({
        totalLeads: overviewData.totalLeads || 0,
        newLeads: overviewData.newLeads || 0,
        convertedLeads: overviewData.convertedLeads || 0,
        qualifiedLeads: overviewData.qualifiedLeads || 0,
        landingPage: landingPageData,
      });

      setRecentActivities(statsData.recentActivities || []);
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
    const datePart = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const timePart = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    return `${datePart} at ${timePart}`;
  };

  const handleCopyUrl = (url) => {
    if (!url) return;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        toast.success('Landing page URL copied');
        setUrlCopied(true);
        if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
        copyTimeoutRef.current = setTimeout(() => setUrlCopied(false), 1800);
      })
      .catch(() => toast.error('Failed to copy URL'));
  };

  let assignedLandingPage = null;
  if (Array.isArray(stats.landingPage) && stats.landingPage.length > 0) {
    assignedLandingPage = stats.landingPage[0];
  } else if (stats.landingPage && typeof stats.landingPage === 'object') {
    assignedLandingPage = stats.landingPage;
  }

  const statCards = [
    {
      name: 'Total Leads',
      value: stats.totalLeads || 0,
      icon: FileText,
      iconBg: 'bg-blue-600 text-white shadow-sm shadow-blue-200',
      waveStroke: '#93c5fd',
      waveFill: '#eff6ff',
    },
    {
      name: 'New Leads',
      value: stats.newLeads || 0,
      icon: Users,
      iconBg: 'bg-emerald-500 text-white shadow-sm shadow-emerald-200',
      waveStroke: '#6ee7b7',
      waveFill: '#ecfdf5',
    },
    {
      name: 'Qualified Leads',
      value: stats.qualifiedLeads || 0,
      icon: Award,
      iconBg: 'bg-purple-600 text-white shadow-sm shadow-purple-200',
      waveStroke: '#c4b5fd',
      waveFill: '#f5f3ff',
    },
    {
      name: 'Converted Leads',
      value: stats.convertedLeads || 0,
      icon: TrendingUp,
      iconBg: 'bg-amber-500 text-white shadow-sm shadow-amber-200',
      waveStroke: '#fcd34d',
      waveFill: '#fffbeb',
    },
  ];

  const quickActions = [
    {
      title: 'View All Leads',
      description: 'Browse and manage all your leads.',
      icon: FileText,
      href: '/sub-admin/leads',
      permission: PERMISSIONS.LEADS_VIEW,
      primary: true,
    },
    {
      title: 'Manage Profile',
      description: 'Update your personal details and settings.',
      icon: User,
      href: '/sub-admin/profile',
      permission: PERMISSIONS.PROFILE_VIEW,
      primary: false,
    },
    {
      title: 'View Analytics',
      description: 'Track lead performance and key insights.',
      icon: BarChart2,
      href: '/sub-admin/analytics',
      permission: PERMISSIONS.ANALYTICS_VIEW,
      primary: false,
    },
  ].filter((action) => hasPermission(user, action.permission));

  const visibleActivities = showAllActivity
    ? recentActivities
    : recentActivities.slice(0, 5);

  const getActivityVisuals = (activity) => {
    if (activity.type === 'lead_status') {
      return {
        Icon: Award,
        badgeClass: 'bg-purple-50 text-purple-600 border-purple-100',
        dotClass: 'bg-purple-500',
      };
    }
    if (activity.type === 'lead_collected') {
      return {
        Icon: UserPlus,
        badgeClass: 'bg-blue-50 text-blue-600 border-blue-100',
        dotClass: 'bg-blue-500',
      };
    }
    const visualByColor = {
      green: {
        Icon: FileText,
        badgeClass: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        dotClass: 'bg-emerald-500',
      },
      purple: {
        Icon: TrendingUp,
        badgeClass: 'bg-purple-50 text-purple-600 border-purple-100',
        dotClass: 'bg-purple-500',
      },
      yellow: {
        Icon: Globe,
        badgeClass: 'bg-amber-50 text-amber-600 border-amber-100',
        dotClass: 'bg-amber-500',
      },
      red: {
        Icon: FileText,
        badgeClass: 'bg-rose-50 text-rose-600 border-rose-100',
        dotClass: 'bg-rose-500',
      },
    };
    return (
      visualByColor[activity.color] || {
        Icon: FileText,
        badgeClass: 'bg-blue-50 text-blue-600 border-blue-100',
        dotClass: 'bg-blue-500',
      }
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <span className="h-6 w-1 rounded-full bg-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Dashboard Overview
          </h1>
        </div>
        <p className="mt-1 text-sm text-gray-500 pl-4">
          Welcome to your sub-admin dashboard. Here&apos;s a quick overview of your assigned landing page and lead performance.
        </p>
      </div>

      {/* Assigned Landing Page Hero Card */}
      <div className="relative overflow-hidden rounded-2xl border border-gray-200/90 bg-gradient-to-br from-white via-white to-blue-50/70 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 relative z-10">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="h-14 w-14 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0 shadow-sm">
              <Globe className="h-7 w-7" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-gray-500">Assigned Landing Page</p>
              <h2 className="text-xl font-bold text-gray-900 mt-0.5 truncate">
                {assignedLandingPage ? assignedLandingPage.name : 'Not assigned'}
              </h2>
              {assignedLandingPage?.description && (
                <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">
                  {assignedLandingPage.description}
                </p>
              )}

              {assignedLandingPage?.url && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200/90 px-3 py-1.5 max-w-full">
                  <Link2 className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                  <a
                    href={assignedLandingPage.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 hover:underline truncate max-w-[260px] sm:max-w-md"
                    title={assignedLandingPage.url}
                  >
                    {assignedLandingPage.url}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(assignedLandingPage.url)}
                    title="Copy landing page URL"
                    aria-label="Copy landing page URL"
                    className="ml-1 p-1 rounded text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors shrink-0"
                  >
                    {urlCopied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Subtle Decorative Browser Card Illustration */}
          <div className="hidden lg:flex items-center justify-end shrink-0 pr-2" aria-hidden="true">
            <div className="w-36 h-24 rounded-xl bg-gradient-to-br from-blue-100/80 to-indigo-100/60 border border-blue-200/60 p-2.5 shadow-inner rotate-[4deg]">
              <div className="flex items-center gap-1 mb-2">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
              </div>
              <div className="grid grid-cols-3 gap-1.5 h-14 items-end">
                <div className="col-span-1 h-12 rounded-md bg-white/75" />
                <div className="col-span-2 h-12 rounded-md bg-white/90 p-1.5 flex items-end gap-1">
                  <span className="w-2.5 h-4 rounded-sm bg-blue-400/70" />
                  <span className="w-2.5 h-7 rounded-sm bg-blue-500/80" />
                  <span className="w-2.5 h-5 rounded-sm bg-indigo-400/70" />
                  <span className="w-2.5 h-9 rounded-sm bg-blue-600/80" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.name}
            className="relative overflow-hidden rounded-xl border border-gray-200/90 bg-white p-4 shadow-sm flex items-center gap-4"
          >
            <div
              className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 relative z-10 ${stat.iconBg}`}
            >
              <stat.icon className="h-5 w-5" />
            </div>
            <div className="relative z-10">
              <p className="text-xs font-medium text-gray-500">{stat.name}</p>
              <p className="text-2xl font-bold text-gray-900 mt-0.5">
                {(stat.value || 0).toLocaleString()}
              </p>
            </div>
            <WaveAccent strokeColor={stat.waveStroke} fillColor={stat.waveFill} />
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      {quickActions.length > 0 && (
        <div className="rounded-2xl border border-gray-200/90 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-start gap-3 mb-4">
            <div className="h-9 w-9 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Quick Actions</h3>
              <p className="text-xs text-gray-500">
                Frequently used actions to manage your leads and account.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            {quickActions.map((action) => (
              <button
                key={action.title}
                type="button"
                onClick={() => navigate(action.href)}
                className={`group flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all ${
                  action.primary
                    ? 'border-blue-200 bg-blue-50/40 hover:bg-blue-50/80 hover:border-blue-300'
                    : 'border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${
                      action.primary
                        ? 'bg-blue-100/80 text-blue-600'
                        : 'bg-indigo-50 text-indigo-600'
                    }`}
                  >
                    <action.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-gray-900">
                      {action.title}
                    </div>
                    <div className="text-xs text-gray-500 truncate mt-0.5">
                      {action.description}
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-gray-700 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="rounded-2xl border border-gray-200/90 bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-start gap-3">
            <div className="h-9 w-9 rounded-lg bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Recent Activity</h3>
              <p className="text-xs text-gray-500">
                A timeline of recent actions and lead updates.
              </p>
            </div>
          </div>

          {recentActivities.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (recentActivities.length > 5) {
                  setShowAllActivity((prev) => !prev);
                } else {
                  navigate('/sub-admin/leads');
                }
              }}
              className="inline-flex items-center gap-1 self-start sm:self-auto px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-medium text-gray-700 transition-colors"
            >
              <span>
                {recentActivities.length > 5 && showAllActivity
                  ? 'Show Less'
                  : 'View All Activity'}
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-gray-400" />
            </button>
          )}
        </div>

        {recentActivities.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">
            No recent activity found.
          </p>
        ) : (
          <div
            className={`relative pl-4 space-y-4 ${
              showAllActivity ? 'max-h-[400px] overflow-y-auto pr-2' : ''
            }`}
          >
            {/* Vertical timeline line */}
            <div
              className="absolute left-[7px] top-3 bottom-3 w-px bg-gray-200"
              aria-hidden="true"
            />

            {visibleActivities.map((activity) => {
              const { Icon, badgeClass, dotClass } = getActivityVisuals(activity);
              return (
                <div key={activity.id} className="relative flex items-start justify-between gap-4">
                  {/* Timeline dot */}
                  <span
                    className={`absolute -left-[13px] top-3.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${dotClass}`}
                    aria-hidden="true"
                  />

                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`h-9 w-9 rounded-lg border flex items-center justify-center shrink-0 ${badgeClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900">
                        {activity.title}
                      </p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {activity.description}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs text-gray-400 whitespace-nowrap shrink-0 pt-1">
                    {formatActivityTime(activity.time)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SubAdminStats;
