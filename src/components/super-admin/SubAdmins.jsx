import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useForm } from 'react-hook-form';
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  Building2,
  Globe,
  Mail,
  Phone,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  Layers,
  Search,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  MoreVertical,
  RotateCcw,
  Loader2,
  X,
  Check,
  Shield,
  UserPlus,
  User,
  Lock,
  Eye,
  EyeOff,
  Activity,
  LayoutGrid,
  BarChart3,
  Settings,
  Edit,
} from 'lucide-react';
import { superAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { PERMISSIONS } from '../../constants/permissions';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import ModulePermissionsGrid from '../shared/ModulePermissionsGrid';

const ASSIGNABLE_PERMISSIONS = [
  { key: PERMISSIONS.DASHBOARD_VIEW, label: 'Dashboard', Icon: LayoutGrid },
  { key: PERMISSIONS.LEADS_VIEW, label: 'Leads (View)', Icon: Users },
  { key: PERMISSIONS.LEADS_EDIT, label: 'Leads (Edit)', Icon: Pencil },
  { key: PERMISSIONS.ANALYTICS_VIEW, label: 'Analytics', Icon: BarChart3 },
  { key: PERMISSIONS.SUB_ADMINS_VIEW, label: 'Sub admins (View)', Icon: Users },
  { key: PERMISSIONS.SUB_ADMINS_MANAGE, label: 'Sub admins (Manage)', Icon: Settings },
  { key: PERMISSIONS.PROFILE_VIEW, label: 'Profile (View)', Icon: User },
  { key: PERMISSIONS.PROFILE_EDIT, label: 'Profile (Edit)', Icon: Edit },
];

const DEFAULT_CREATE_PERMISSIONS = ASSIGNABLE_PERMISSIONS.map((p) => p.key);

const AVATAR_TONES = [
  'bg-blue-100 text-blue-700',
  'bg-indigo-100 text-indigo-700',
  'bg-purple-100 text-purple-700',
  'bg-sky-100 text-sky-700',
];

const getId = (obj) =>
  typeof obj === 'string' ? obj : (obj && (obj._id || obj.id)) || '';

const getStatusBadgeConfig = (status) => {
  switch (status) {
    case 'approved':
      return {
        label: 'Approved',
        classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
        Icon: CheckCircle2,
      };
    case 'pending':
      return {
        label: 'Pending',
        classes: 'bg-amber-50 text-amber-700 border-amber-200/80',
        Icon: Clock,
      };
    case 'rejected':
      return {
        label: 'Rejected',
        classes: 'bg-rose-50 text-rose-700 border-rose-200/80',
        Icon: XCircle,
      };
    default:
      return {
        label: status || 'Pending',
        classes: 'bg-gray-50 text-gray-700 border-gray-200',
        Icon: Clock,
      };
  }
};

const SubAdmins = () => {
  const [subAdmins, setSubAdmins] = useState([]);
  const [landingPages, setLandingPages] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  // Filters & pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState('all');
  const [landingPageFilter, setLandingPageFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [paginationInfo, setPaginationInfo] = useState({});
  const [summary, setSummary] = useState(null);

  // Floating popovers (permissions & row actions)
  const [openPermissionsMenu, setOpenPermissionsMenu] = useState(null);
  const [openActionMenu, setOpenActionMenu] = useState(null);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const searchInputRef = useRef(null);
  const requestIdRef = useRef(0);

  const resetToFirstPage = useCallback(() => {
    setPage(1);
  }, []);

  const debouncedSearchTerm = useDebouncedValue(searchTerm.trim(), 400, resetToFirstPage);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm();
  const selectedPermissions = watch('permissions') || [];

  // Fetch active landing pages once on mount for filter & modal dropdowns
  useEffect(() => {
    let isMounted = true;
    const fetchLandingPages = async () => {
      try {
        const pagesResponse = await superAdminAPI.getLandingPages({
          status: 'active',
          limit: 1000,
        });
        if (!isMounted) return;
        const pagesArray = pagesResponse.data.data || pagesResponse.data;
        setLandingPages(Array.isArray(pagesArray) ? pagesArray : []);
      } catch (error) {
        console.error('Error fetching landing pages:', error);
      }
    };

    fetchLandingPages();
    return () => {
      isMounted = false;
    };
  }, []);

  const fetchSubAdmins = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      setIsFetching(true);
      const adminsResponse = await superAdminAPI.getSubAdmins({
        page,
        limit,
        search: debouncedSearchTerm !== '' ? debouncedSearchTerm : undefined,
        company: companyFilter !== 'all' ? companyFilter : undefined,
        landingPage: landingPageFilter !== 'all' ? landingPageFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      });

      if (requestId !== requestIdRef.current) return;

      const adminsArray = adminsResponse.data.data || adminsResponse.data;
      setSubAdmins(Array.isArray(adminsArray) ? adminsArray : []);
      setTotal(adminsResponse.data.total ?? adminsResponse.data.count ?? adminsArray.length);
      setPaginationInfo(adminsResponse.data.pagination || {});
      if (adminsResponse.data.summary) {
        setSummary(adminsResponse.data.summary);
      }
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      console.error('Error fetching sub admins:', error);
      toast.error('Failed to load sub admins');
    } finally {
      if (requestId === requestIdRef.current) {
        setInitialLoading(false);
        setIsFetching(false);
      }
    }
  }, [page, limit, debouncedSearchTerm, companyFilter, landingPageFilter, statusFilter]);

  useEffect(() => {
    fetchSubAdmins();
  }, [fetchSubAdmins]);

  // Close floating popovers on outside click or Escape; keep open & anchored on scroll
  useEffect(() => {
    if (!openPermissionsMenu && !openActionMenu) return undefined;

    const handleInteraction = (e) => {
      if (e.type === 'keydown') {
        if (e.key === 'Escape') {
          setOpenPermissionsMenu(null);
          setOpenActionMenu(null);
        }
        return;
      }

      if (e.type === 'mousedown') {
        if (
          e.target.closest('[data-permissions-popover="true"]') ||
          e.target.closest('[data-action-popover="true"]')
        ) {
          return;
        }
        setOpenPermissionsMenu(null);
        setOpenActionMenu(null);
        return;
      }

      if (e.type === 'scroll' || e.type === 'resize') {
        // Allow scrolling inside the popover itself without closing or repositioning
        if (
          e.target instanceof Element &&
          (e.target.closest('[data-permissions-popover="true"]') ||
            e.target.closest('[data-action-popover="true"]'))
        ) {
          return;
        }

        if (openPermissionsMenu?.triggerEl) {
          const el = openPermissionsMenu.triggerEl;
          if (!document.contains(el)) {
            setOpenPermissionsMenu(null);
          } else {
            const rect = el.getBoundingClientRect();
            const menuHeight = 320;
            const openUp = window.innerHeight - rect.bottom < menuHeight + 16;
            setOpenPermissionsMenu((prev) =>
              prev
                ? {
                    ...prev,
                    top: openUp ? rect.top - 6 : rect.bottom + 6,
                    left: Math.min(rect.left, Math.max(window.innerWidth - 268, 12)),
                    openUp,
                  }
                : null
            );
          }
        }

        if (openActionMenu?.triggerEl) {
          const el = openActionMenu.triggerEl;
          if (!document.contains(el)) {
            setOpenActionMenu(null);
          } else {
            const rect = el.getBoundingClientRect();
            const menuHeight = 200;
            const openUp = window.innerHeight - rect.bottom < menuHeight + 16;
            setOpenActionMenu((prev) =>
              prev
                ? {
                    ...prev,
                    top: openUp ? rect.top - 6 : rect.bottom + 6,
                    right: Math.max(window.innerWidth - rect.right, 12),
                    openUp,
                  }
                : null
            );
          }
        }
      }
    };

    document.addEventListener('mousedown', handleInteraction);
    document.addEventListener('keydown', handleInteraction);
    window.addEventListener('scroll', handleInteraction, true);
    window.addEventListener('resize', handleInteraction);

    return () => {
      document.removeEventListener('mousedown', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
      window.removeEventListener('scroll', handleInteraction, true);
      window.removeEventListener('resize', handleInteraction);
    };
  }, [openPermissionsMenu, openActionMenu]);

  const handleOpenPermissionsMenu = (e, admin) => {
    const adminId = getId(admin);
    setOpenActionMenu(null);
    if (openPermissionsMenu && openPermissionsMenu.id === adminId) {
      setOpenPermissionsMenu(null);
      return;
    }
    const triggerEl = e.currentTarget;
    const rect = triggerEl.getBoundingClientRect();
    const menuHeight = 320;
    const openUp = window.innerHeight - rect.bottom < menuHeight + 16;
    setOpenPermissionsMenu({
      id: adminId,
      admin,
      triggerEl,
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left: Math.min(rect.left, Math.max(window.innerWidth - 268, 12)),
      openUp,
    });
  };

  const handleOpenActionMenu = (e, admin) => {
    const adminId = getId(admin);
    setOpenPermissionsMenu(null);
    if (openActionMenu && openActionMenu.id === adminId) {
      setOpenActionMenu(null);
      return;
    }
    const triggerEl = e.currentTarget;
    const rect = triggerEl.getBoundingClientRect();
    const menuHeight = 200;
    const openUp = window.innerHeight - rect.bottom < menuHeight + 16;
    setOpenActionMenu({
      id: adminId,
      admin,
      triggerEl,
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      right: Math.max(window.innerWidth - rect.right, 12),
      openUp,
    });
  };

  const onSubmit = async (data) => {
    try {
      const payload = {
        name: data.name,
        email: data.email,
        companyName: data.companyName,
        phone: data.phone || '',
        landingPageId: data.landingPageId || '',
        status: data.status || 'approved',
        permissions: Array.isArray(data.permissions) ? data.permissions : [],
      };

      if (editingAdmin) {
        const adminId = getId(editingAdmin);
        if (!adminId) {
          toast.error('Invalid admin ID');
          return;
        }
        await superAdminAPI.updateSubAdmin(adminId, payload);
        toast.success('Sub admin updated successfully');
      } else {
        await superAdminAPI.createSubAdmin({
          ...payload,
          password: data.password,
        });
        toast.success('Sub admin created successfully');
      }

      setShowModal(false);
      setEditingAdmin(null);
      reset();
      fetchSubAdmins();
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.errors?.[0]?.msg ||
        'Operation failed';
      toast.error(message);
    }
  };

  const handleEdit = (admin) => {
    setEditingAdmin(admin);
    const editData = {
      name: admin.name || '',
      email: admin.email || '',
      companyName: admin.companyName || '',
      phone: admin.phone || '',
      status: admin.status || 'approved',
      landingPageId:
        admin.landingPage?._id ||
        admin.landingPage?.id ||
        admin.access?.[0]?.landingPage?._id ||
        admin.access?.[0]?.landingPage?.id ||
        '',
      permissions: Array.isArray(admin.permissions) ? admin.permissions : [],
    };
    reset(editData);
    setShowModal(true);
  };

  const handleDelete = async (admin) => {
    const adminId = getId(admin);
    if (!adminId) {
      toast.error('Invalid admin ID');
      return;
    }

    if (window.confirm('Are you sure you want to delete this sub admin?')) {
      try {
        await superAdminAPI.deleteSubAdmin(adminId);
        toast.success('Sub admin deleted successfully');
        fetchSubAdmins();
      } catch (error) {
        const message = error.response?.data?.message || 'Delete failed';
        toast.error(message);
      }
    }
  };

  const handleUpdateStatus = async (admin, nextStatus) => {
    const adminId = getId(admin);
    if (!adminId) return;
    try {
      setUpdatingStatusId(adminId);
      await superAdminAPI.updateSubAdmin(adminId, { status: nextStatus });
      toast.success(`Sub admin status updated to ${nextStatus}`);
      fetchSubAdmins();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update status';
      toast.error(message);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const openCreateModal = () => {
    setEditingAdmin(null);
    setShowPassword(false);
    reset({
      name: '',
      email: '',
      companyName: '',
      phone: '',
      password: '',
      landingPageId: '',
      status: 'approved',
      permissions: DEFAULT_CREATE_PERMISSIONS,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingAdmin(null);
    setShowPassword(false);
    reset();
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setCompanyFilter('all');
    setLandingPageFilter('all');
    setStatusFilter('all');
    setPage(1);
  };

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    companyFilter !== 'all' ||
    landingPageFilter !== 'all' ||
    statusFilter !== 'all';

  const filteredAdmins = Array.isArray(subAdmins) ? subAdmins : [];

  // KPI metrics with graceful fallback if summary isn't present
  const totalSubAdminsCount = summary?.totalSubAdmins ?? total;
  const approvedCount =
    summary?.approvedCount ??
    filteredAdmins.filter((a) => a.status === 'approved').length;
  const pendingCount =
    summary?.pendingCount ??
    filteredAdmins.filter((a) => a.status === 'pending').length;
  const rejectedCount =
    summary?.rejectedCount ??
    filteredAdmins.filter((a) => a.status === 'rejected').length;

  const companyOptions = (() => {
    const rawList =
      summary?.companies && summary.companies.length > 0
        ? summary.companies
        : filteredAdmins.map((a) => a.companyName?.trim()).filter(Boolean);
    const deduped = new Map();
    for (const name of rawList) {
      const trimmed = typeof name === 'string' ? name.trim() : '';
      if (!trimmed) continue;
      const key = trimmed.toLowerCase().replace(/[-_\s]+/g, ' ');
      if (!deduped.has(key)) {
        deduped.set(key, trimmed);
      }
    }
    return Array.from(deduped.values()).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: 'base' })
    );
  })();

  const onNextPage = () => {
    if (paginationInfo.next) setPage(paginationInfo.next.page);
  };

  const onPrevPage = () => {
    if (paginationInfo.prev) setPage(paginationInfo.prev.page);
  };

  const onPageSelect = (num) => setPage(num);
  const totalPages = Math.ceil(total / limit) || 1;

  const renderPageNumbers = () => {
    const pagesArr = [];
    for (let i = 1; i <= totalPages; i++) {
      const isCurrent = i === page;
      pagesArr.push(
        <button
          key={i}
          type="button"
          onClick={() => onPageSelect(i)}
          disabled={isCurrent || isFetching}
          className={`min-w-[34px] h-9 px-3 rounded-lg text-sm font-medium border transition-colors ${
            isCurrent
              ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
          }`}
        >
          {i}
        </button>
      );
    }
    return pagesArr;
  };

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!Array.isArray(subAdmins)) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-600">
          Error: Invalid data format received from server
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Sub Admins
            </h1>
            <p className="mt-0.5 text-sm text-gray-500">
              Manage sub admin accounts and their landing page access.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 shadow-sm transition-colors w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add Sub Admin
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-blue-100/90 bg-gradient-to-br from-blue-50/70 via-white to-white p-4 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-blue-100/80 text-blue-600 flex items-center justify-center shrink-0">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">Total Sub Admins</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">
              {Number(totalSubAdminsCount).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-100/90 bg-gradient-to-br from-emerald-50/70 via-white to-white p-4 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-emerald-100/90 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">Approved</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">
              {Number(approvedCount).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-amber-100/90 bg-gradient-to-br from-amber-50/70 via-white to-white p-4 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-amber-100/90 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">Pending</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">
              {Number(pendingCount).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-rose-100/90 bg-gradient-to-br from-rose-50/70 via-white to-white p-4 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-xl bg-rose-100/90 text-rose-600 flex items-center justify-center shrink-0">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">Rejected</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">
              {Number(rejectedCount).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Search & Filters Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 lg:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search sub admins by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {(isFetching || searchTerm) && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
              {isFetching ? (
                <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
              ) : (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchTerm('');
                    searchInputRef.current?.focus();
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Company Filter */}
          <div className="relative">
            <Building2 className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Filter by company"
              value={companyFilter}
              onChange={(e) => {
                setCompanyFilter(e.target.value);
                setPage(1);
              }}
              className="appearance-none pl-9 pr-9 py-2.5 text-sm bg-white border border-gray-200 rounded-lg shadow-sm text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer max-w-[200px]"
            >
              <option value="all">All Companies</option>
              {companyOptions.map((company) => (
                <option key={company} value={company}>
                  {company}
                </option>
              ))}
            </select>
            <ChevronDown className="h-4 w-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Landing Page Filter */}
          <div className="relative">
            <Globe className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Filter by landing page"
              value={landingPageFilter}
              onChange={(e) => {
                setLandingPageFilter(e.target.value);
                setPage(1);
              }}
              className="appearance-none pl-9 pr-9 py-2.5 text-sm bg-white border border-gray-200 rounded-lg shadow-sm text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer max-w-[210px]"
            >
              <option value="all">All Landing Pages</option>
              <option value="unassigned">Not assigned</option>
              {landingPages.map((lp) => {
                const pid = getId(lp);
                return (
                  <option key={pid} value={pid}>
                    {lp.name}
                  </option>
                );
              })}
            </select>
            <ChevronDown className="h-4 w-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <Layers className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="appearance-none pl-9 pr-9 py-2.5 text-sm bg-white border border-gray-200 rounded-lg shadow-sm text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
            <ChevronDown className="h-4 w-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Reset Button */}
          <button
            type="button"
            onClick={handleResetFilters}
            disabled={!hasActiveFilters}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium rounded-lg text-blue-600 hover:bg-blue-50 disabled:text-gray-400 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Sub Admins Table Card */}
      <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm overflow-hidden">
        <div
          className={`overflow-x-auto transition-opacity duration-150 ${
            isFetching ? 'opacity-60' : 'opacity-100'
          }`}
        >
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50/80">
              <tr>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Admin
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Landing Page
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Module Access
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredAdmins.map((admin, index) => {
                const adminId = getId(admin);
                const landingPageName =
                  admin.landingPage?.name || admin.access?.[0]?.landingPage?.name;
                const statusCfg = getStatusBadgeConfig(admin.status);
                const StatusIcon = statusCfg.Icon;
                const avatarTone = AVATAR_TONES[index % AVATAR_TONES.length];
                const initial = (admin.name || admin.email || '?').charAt(0).toUpperCase();

                return (
                  <tr
                    key={adminId}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${avatarTone}`}
                        >
                          {initial}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-gray-900">
                            {admin.name}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
                            <Mail className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                            <span className="truncate">{admin.email}</span>
                          </div>
                          {admin.phone && (
                            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
                              <Phone className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                              <span>{admin.phone}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-sm text-gray-700">
                        <Building2 className="h-4 w-4 text-gray-400 shrink-0" />
                        <span>{admin.companyName || '—'}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      {landingPageName ? (
                        <div className="flex items-center gap-2 text-sm text-gray-700">
                          <Globe className="h-4 w-4 text-gray-400 shrink-0" />
                          <span>{landingPageName}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400 italic">
                          Not assigned
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border ${statusCfg.classes}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" />
                        {statusCfg.label}
                      </span>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        data-permissions-popover="true"
                        onClick={(e) => handleOpenPermissionsMenu(e, admin)}
                        className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 focus:outline-none"
                      >
                        <span>View Permissions</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                        <span>
                          {admin.createdAt
                            ? new Date(admin.createdAt).toLocaleDateString()
                            : '—'}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(admin)}
                          className="p-1.5 rounded-lg border border-gray-200 text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-colors"
                          title="Edit sub admin"
                          aria-label={`Edit ${admin.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(admin)}
                          className="p-1.5 rounded-lg border border-gray-200 text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors"
                          title="Delete sub admin"
                          aria-label={`Delete ${admin.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          data-action-popover="true"
                          onClick={(e) => handleOpenActionMenu(e, admin)}
                          className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                          title="More actions"
                          aria-label={`More actions for ${admin.name}`}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {!isFetching && filteredAdmins.length === 0 && (
          <div className="text-center py-12 px-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mb-3">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-semibold text-gray-900">
              No sub admins found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {hasActiveFilters
                ? 'Try adjusting your search or filter criteria.'
                : 'Get started by adding your first sub admin.'}
            </p>
          </div>
        )}

        {/* Footer & Pagination */}
        <div className="border-t border-gray-100 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">
          <div className="text-sm text-gray-500">
            Showing <span className="font-medium text-gray-700">{filteredAdmins.length}</span> of{' '}
            <span className="font-medium text-gray-700">{total}</span> sub admins
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrevPage}
              disabled={!paginationInfo.prev || isFetching}
              className="inline-flex items-center gap-1 px-3 h-9 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            {renderPageNumbers()}
            <button
              type="button"
              onClick={onNextPage}
              disabled={!paginationInfo.next || isFetching}
              className="inline-flex items-center gap-1 px-3 h-9 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Floating Module Permissions Popover */}
      {openPermissionsMenu && (
        <div
          data-permissions-popover="true"
          style={{
            position: 'fixed',
            top: openPermissionsMenu.top,
            left: openPermissionsMenu.left,
            transform: openPermissionsMenu.openUp ? 'translateY(-100%)' : 'none',
          }}
          className="z-50 w-64 rounded-xl bg-white shadow-xl border border-gray-200 overflow-hidden text-sm"
        >
          <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-blue-600" />
              <span className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Module Permissions
              </span>
            </div>
            <span className="text-xs font-medium text-gray-400">
              {(openPermissionsMenu.admin.permissions || []).length}
            </span>
          </div>
          <ul className="py-1.5 max-h-72 overflow-y-auto">
            {(openPermissionsMenu.admin.permissions || []).length > 0 ? (
              (openPermissionsMenu.admin.permissions || []).map((permission) => {
                const permissionLabel =
                  ASSIGNABLE_PERMISSIONS.find((perm) => perm.key === permission)?.label ||
                  permission;
                return (
                  <li
                    key={permission}
                    className="px-4 py-1.5 text-gray-700 flex items-center gap-2 text-xs"
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{permissionLabel}</span>
                  </li>
                );
              })
            ) : (
              <li className="px-4 py-2.5 text-xs text-gray-500">
                No specific permissions assigned
              </li>
            )}
          </ul>
          <div className="px-3 py-2 bg-gray-50 border-t border-gray-100">
            <button
              type="button"
              onClick={() => {
                const target = openPermissionsMenu.admin;
                setOpenPermissionsMenu(null);
                handleEdit(target);
              }}
              className="w-full text-center text-xs font-medium text-blue-600 hover:text-blue-700 py-1 rounded hover:bg-blue-50 transition-colors"
            >
              Edit Permissions
            </button>
          </div>
        </div>
      )}

      {/* Floating Row Actions Menu */}
      {openActionMenu && (
        <div
          data-action-popover="true"
          style={{
            position: 'fixed',
            top: openActionMenu.top,
            right: openActionMenu.right,
            transform: openActionMenu.openUp ? 'translateY(-100%)' : 'none',
          }}
          className="z-50 w-48 rounded-xl bg-white shadow-lg border border-gray-200 py-1.5 text-sm"
        >
          {openActionMenu.admin.status !== 'approved' && (
            <button
              type="button"
              disabled={updatingStatusId === getId(openActionMenu.admin)}
              onClick={() => {
                const target = openActionMenu.admin;
                setOpenActionMenu(null);
                handleUpdateStatus(target, 'approved');
              }}
              className="w-full px-3.5 py-2 text-left text-emerald-700 hover:bg-emerald-50 flex items-center gap-2.5 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              Approve
            </button>
          )}

          {openActionMenu.admin.status !== 'pending' && (
            <button
              type="button"
              disabled={updatingStatusId === getId(openActionMenu.admin)}
              onClick={() => {
                const target = openActionMenu.admin;
                setOpenActionMenu(null);
                handleUpdateStatus(target, 'pending');
              }}
              className="w-full px-3.5 py-2 text-left text-amber-700 hover:bg-amber-50 flex items-center gap-2.5 disabled:opacity-50"
            >
              <Clock className="h-4 w-4" />
              Mark Pending
            </button>
          )}

          {openActionMenu.admin.status !== 'rejected' && (
            <button
              type="button"
              disabled={updatingStatusId === getId(openActionMenu.admin)}
              onClick={() => {
                const target = openActionMenu.admin;
                setOpenActionMenu(null);
                handleUpdateStatus(target, 'rejected');
              }}
              className="w-full px-3.5 py-2 text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 disabled:opacity-50"
            >
              <XCircle className="h-4 w-4" />
              Reject
            </button>
          )}

          <div className="my-1 border-t border-gray-100" />

          <button
            type="button"
            onClick={() => {
              const target = openActionMenu.admin;
              setOpenActionMenu(null);
              handleEdit(target);
            }}
            className="w-full px-3.5 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2.5"
          >
            <Pencil className="h-4 w-4 text-blue-600" />
            Edit Details
          </button>

          <button
            type="button"
            onClick={() => {
              const target = openActionMenu.admin;
              setOpenActionMenu(null);
              handleDelete(target);
            }}
            className="w-full px-3.5 py-2 text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2.5"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 py-8 text-center sm:p-6">
            <div
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] transition-opacity"
              onClick={closeModal}
            ></div>

            <div className="relative inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl border border-slate-200/80 transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
              <form onSubmit={handleSubmit(onSubmit)}>
                {/* Modal Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                      <UserPlus className="h-4 w-4" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {editingAdmin ? 'Edit Sub Admin' : 'Create Sub Admin'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Modal Body */}
                <div className="bg-white px-6 py-5 space-y-6">
                  {/* 2-Column Fields Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                    {/* Name */}
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5">
                        <User className="h-3.5 w-3.5 text-gray-500" />
                        <span>Name</span>
                      </label>
                      <input
                        type="text"
                        {...register('name', { required: 'Name is required' })}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                          errors.name ? 'border-red-500' : 'border-gray-200'
                        }`}
                        placeholder="Enter full name"
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5">
                        <Mail className="h-3.5 w-3.5 text-gray-500" />
                        <span>Email</span>
                      </label>
                      <input
                        type="email"
                        {...register('email', {
                          required: 'Email is required',
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Invalid email address',
                          },
                        })}
                        disabled={Boolean(editingAdmin)}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                          editingAdmin
                            ? 'bg-gray-50 text-gray-500 cursor-not-allowed border-gray-200'
                            : errors.email
                            ? 'border-red-500'
                            : 'border-gray-200'
                        }`}
                        placeholder="Enter email address"
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                      )}
                    </div>

                    {/* Company Name */}
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5">
                        <Building2 className="h-3.5 w-3.5 text-gray-500" />
                        <span>Company Name</span>
                      </label>
                      <input
                        type="text"
                        {...register('companyName', { required: 'Company name is required' })}
                        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                          errors.companyName ? 'border-red-500' : 'border-gray-200'
                        }`}
                        placeholder="Enter company name"
                      />
                      {errors.companyName && (
                        <p className="mt-1 text-xs text-red-600">{errors.companyName.message}</p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5">
                        <Phone className="h-3.5 w-3.5 text-gray-500" />
                        <span>Phone</span>
                      </label>
                      <input
                        type="tel"
                        {...register('phone')}
                        className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        placeholder="Enter phone number (optional)"
                      />
                    </div>

                    {/* Password (create only) */}
                    {!editingAdmin && (
                      <div>
                        <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5">
                          <Lock className="h-3.5 w-3.5 text-gray-500" />
                          <span>Password</span>
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            {...register('password', {
                              required: 'Password is required',
                              minLength: {
                                value: 6,
                                message: 'Password must be at least 6 characters',
                              },
                            })}
                            className={`w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${
                              errors.password ? 'border-red-500' : 'border-gray-200'
                            }`}
                            placeholder="Enter password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                        {errors.password && (
                          <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
                        )}
                      </div>
                    )}

                    {/* Landing Page */}
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5">
                        <Layers className="h-3.5 w-3.5 text-gray-500" />
                        <span>Landing Page</span>
                      </label>
                      <div className="relative">
                        <select
                          {...register('landingPageId')}
                          className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 pr-9 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                          <option value="">Select landing page</option>
                          {landingPages.map((lp) => (
                            <option key={getId(lp)} value={getId(lp)}>
                              {lp.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="h-4 w-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>

                    {/* Status */}
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-700 mb-1.5">
                        <Activity className="h-3.5 w-3.5 text-gray-500" />
                        <span>Status</span>
                      </label>
                      <div className="relative">
                        <select
                          {...register('status')}
                          defaultValue="approved"
                          className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 pr-9 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                        <ChevronDown className="h-4 w-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {/* Module Permissions Section */}
                  <ModulePermissionsGrid
                    permissionsList={ASSIGNABLE_PERMISSIONS}
                    selectedPermissions={selectedPermissions}
                    register={register}
                  />
                </div>

                {/* Modal Footer */}
                <div className="bg-gray-50/70 px-6 py-4 flex justify-end gap-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl bg-gray-200/80 hover:bg-gray-300/80 px-5 py-2.5 text-sm font-semibold text-gray-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-blue-600 hover:bg-blue-700 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors"
                  >
                    {editingAdmin ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubAdmins;
