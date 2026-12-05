import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useForm } from 'react-hook-form';
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Search,
  Layers,
  Check,
  BarChart2,
  Filter,
  ArrowUpDown,
  ExternalLink,
  MoreVertical,
  Link2,
  Copy,
  Power,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Loader2,
  Tag,
  Megaphone,
  Target,
} from 'lucide-react';
import { superAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';

const PLATFORM_OPTIONS = [
  { value: 'facebook', label: 'Facebook' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'google', label: 'Google Ads' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'twitter', label: 'Twitter / X' },
];

const getId = (obj) =>
  typeof obj === 'string' ? obj : (obj && (obj._id || obj.id)) || '';

const buildUtmUrl = (baseUrl, { platform, medium, campaign }) => {
  try {
    if (!baseUrl || !platform) return '';
    const urlObj = new URL(baseUrl);
    urlObj.searchParams.set('utm_source', platform);
    urlObj.searchParams.set('utm_medium', medium || 'social');
    if (campaign) {
      urlObj.searchParams.set('utm_campaign', campaign);
    } else {
      urlObj.searchParams.delete('utm_campaign');
    }
    return urlObj.toString();
  } catch (err) {
    console.error('Invalid URL for UTM generation:', baseUrl, err);
    return baseUrl || '';
  }
};

const LandingPages = () => {
  const [landingPages, setLandingPages] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingPage, setEditingPage] = useState(null);
  const [showFormConfig, setShowFormConfig] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [paginationInfo, setPaginationInfo] = useState({});
  const [summary, setSummary] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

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
    formState: { errors },
  } = useForm();

  // Form configuration state
  const [formConfig, setFormConfig] = useState({
    includeDefaultFields: {
      firstName: true,
      lastName: true,
      email: true,
      phone: false,
      company: false,
      message: false,
    },
    formFields: [],
  });

  const [newField, setNewField] = useState({
    name: '',
    label: '',
    type: 'text',
    required: false,
    placeholder: '',
    options: [],
  });

  const [utmConfig, setUtmConfig] = useState({
    platform: 'facebook',
    campaign: '',
    medium: 'social',
    baseUrl: '',
    pageName: '',
  });
  const [showUtmModal, setShowUtmModal] = useState(false);
  const [utmCopied, setUtmCopied] = useState(false);
  const utmCopyTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (utmCopyTimeoutRef.current) {
        clearTimeout(utmCopyTimeoutRef.current);
      }
    };
  }, []);

  const fetchLandingPages = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      setIsFetching(true);
      const response = await superAdminAPI.getLandingPages({
        page,
        limit,
        search: debouncedSearchTerm !== '' ? debouncedSearchTerm : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        sort: sortBy,
      });

      if (requestId !== requestIdRef.current) return;

      const pagesArray = response.data.data || response.data;
      setLandingPages(Array.isArray(pagesArray) ? pagesArray : []);
      setTotal(response.data.total ?? response.data.count ?? pagesArray.length);
      setPaginationInfo(response.data.pagination || {});
      if (response.data.summary) {
        setSummary(response.data.summary);
      }
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      console.error('Error fetching landing pages:', error);
      toast.error('Failed to load landing pages');
    } finally {
      if (requestId === requestIdRef.current) {
        setInitialLoading(false);
        setIsFetching(false);
      }
    }
  }, [page, limit, debouncedSearchTerm, statusFilter, sortBy]);

  useEffect(() => {
    fetchLandingPages();
  }, [fetchLandingPages]);

  // Close row actions menu on outside click, Escape, or scroll
  useEffect(() => {
    if (!openMenu) return undefined;

    const handleClose = (e) => {
      if (e.type === 'keydown' && e.key !== 'Escape') return;
      if (
        e.type === 'mousedown' &&
        e.target.closest('[data-action-menu="true"]')
      ) {
        return;
      }
      setOpenMenu(null);
    };

    document.addEventListener('mousedown', handleClose);
    document.addEventListener('keydown', handleClose);
    window.addEventListener('scroll', handleClose, true);
    window.addEventListener('resize', handleClose);

    return () => {
      document.removeEventListener('mousedown', handleClose);
      document.removeEventListener('keydown', handleClose);
      window.removeEventListener('scroll', handleClose, true);
      window.removeEventListener('resize', handleClose);
    };
  }, [openMenu]);

  const onSubmit = async (data) => {
    try {
      if (editingPage) {
        await superAdminAPI.updateLandingPage(getId(editingPage), data);
        toast.success('Landing page updated successfully');
      } else {
        await superAdminAPI.createLandingPage(data);
        toast.success('Landing page created successfully');
      }
      setShowModal(false);
      setEditingPage(null);
      reset({ name: '', description: '', url: '', status: 'active' });
      fetchLandingPages();
    } catch (error) {
      console.error('Error saving landing page:', error);
      const msg = error.response?.data?.message || 'Failed to save landing page';
      toast.error(msg);
    }
  };

  const handleEdit = (lp) => {
    setEditingPage(lp);
    reset({
      name: lp.name || '',
      description: lp.description || '',
      url: lp.url || '',
      status: lp.status || 'active',
    });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingPage(null);
    reset({ name: '', description: '', url: '', status: 'active' });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingPage(null);
    reset({ name: '', description: '', url: '', status: 'active' });
  };

  const handleDelete = async (id) => {
    if (!id) {
      toast.error('Invalid landing page');
      return;
    }
    if (window.confirm('Are you sure you want to delete this landing page?')) {
      try {
        await superAdminAPI.deleteLandingPage(id);
        toast.success('Landing page deleted successfully');
        fetchLandingPages();
      } catch (error) {
        console.error('Error deleting landing page:', error);
        const msg = error.response?.data?.message || 'Failed to delete landing page';
        toast.error(msg);
      }
    }
  };

  const handleToggleStatus = async (lp) => {
    const id = getId(lp);
    if (!id) return;
    const nextStatus = lp.status === 'active' ? 'inactive' : 'active';
    try {
      setTogglingId(id);
      await superAdminAPI.updateLandingPage(id, { status: nextStatus });
      toast.success(
        `Landing page ${nextStatus === 'active' ? 'activated' : 'deactivated'}`
      );
      fetchLandingPages();
    } catch (error) {
      console.error('Error toggling landing page status:', error);
      toast.error('Failed to update landing page status');
    } finally {
      setTogglingId(null);
    }
  };

  const handleCopyUrl = (url) => {
    if (!url) return;
    navigator.clipboard
      .writeText(url)
      .then(() => toast.success('URL copied to clipboard'))
      .catch(() => toast.error('Failed to copy URL'));
  };

  const handleOpenMenu = (e, lp) => {
    const pid = getId(lp);
    if (openMenu && openMenu.id === pid) {
      setOpenMenu(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const menuHeight = 176;
    const openUp = window.innerHeight - rect.bottom < menuHeight + 16;
    setOpenMenu({
      id: pid,
      page: lp,
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      right: Math.max(window.innerWidth - rect.right, 12),
      openUp,
    });
  };

  const saveFormConfig = async () => {
    try {
      await superAdminAPI.updateLandingPageFormFields(showFormConfig, formConfig);
      toast.success('Form configuration saved successfully');
      setShowFormConfig(null);
      fetchLandingPages();
    } catch (error) {
      console.error('Error saving form config:', error);
      toast.error('Failed to save form configuration');
    }
  };

  const addFormField = () => {
    if (!newField.name || !newField.label) {
      toast.error('Field name and label are required');
      return;
    }

    const field = {
      ...newField,
      order: formConfig.formFields.length,
    };

    setFormConfig({
      ...formConfig,
      formFields: [...formConfig.formFields, field],
    });

    setNewField({
      name: '',
      label: '',
      type: 'text',
      required: false,
      placeholder: '',
      options: [],
    });
  };

  const removeFormField = (index) => {
    const updatedFields = formConfig.formFields.filter((_, i) => i !== index);
    setFormConfig({
      ...formConfig,
      formFields: updatedFields,
    });
  };

  const addOption = (fieldIndex) => {
    const field = formConfig.formFields[fieldIndex];
    if (!field.options) field.options = [];

    const option = prompt('Enter option value:');
    if (option) {
      const updatedFields = [...formConfig.formFields];
      updatedFields[fieldIndex].options.push({ value: option, label: option });
      setFormConfig({
        ...formConfig,
        formFields: updatedFields,
      });
    }
  };

  const removeOption = (fieldIndex, optionIndex) => {
    const updatedFields = [...formConfig.formFields];
    updatedFields[fieldIndex].options.splice(optionIndex, 1);
    setFormConfig({
      ...formConfig,
      formFields: updatedFields,
    });
  };

  const renderFormFieldEditor = (field, index) => (
    <div key={index} className="border rounded-lg p-4 mb-4 bg-white">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Field Name</label>
          <input
            type="text"
            value={field.name}
            onChange={(e) => {
              const updatedFields = [...formConfig.formFields];
              updatedFields[index].name = e.target.value;
              setFormConfig({ ...formConfig, formFields: updatedFields });
            }}
            className="input-field"
            placeholder="e.g., budget, project_type"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Display Label</label>
          <input
            type="text"
            value={field.label}
            onChange={(e) => {
              const updatedFields = [...formConfig.formFields];
              updatedFields[index].label = e.target.value;
              setFormConfig({ ...formConfig, formFields: updatedFields });
            }}
            className="input-field"
            placeholder="e.g., Budget, Project Type"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Field Type</label>
          <select
            value={field.type}
            onChange={(e) => {
              const updatedFields = [...formConfig.formFields];
              updatedFields[index].type = e.target.value;
              setFormConfig({ ...formConfig, formFields: updatedFields });
            }}
            className="input-field"
          >
            <option value="text">Text</option>
            <option value="email">Email</option>
            <option value="phone">Phone</option>
            <option value="textarea">Text Area</option>
            <option value="select">Select</option>
            <option value="checkbox">Checkbox</option>
            <option value="radio">Radio</option>
            <option value="number">Number</option>
            <option value="date">Date</option>
            <option value="url">URL</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Required</label>
          <div className="flex items-center">
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) => {
                const updatedFields = [...formConfig.formFields];
                updatedFields[index].required = e.target.checked;
                setFormConfig({ ...formConfig, formFields: updatedFields });
              }}
              className="mr-2"
            />
            <span className="text-sm text-gray-600">Required field</span>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Placeholder</label>
          <input
            type="text"
            value={field.placeholder || ''}
            onChange={(e) => {
              const updatedFields = [...formConfig.formFields];
              updatedFields[index].placeholder = e.target.value;
              setFormConfig({ ...formConfig, formFields: updatedFields });
            }}
            className="input-field"
            placeholder="Optional placeholder text"
          />
        </div>
      </div>

      {(field.type === 'select' || field.type === 'radio') && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
          <div className="space-y-2">
            {field.options &&
              field.options.map((option, optionIndex) => (
                <div key={optionIndex} className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={option.value}
                    onChange={(e) => {
                      const updatedFields = [...formConfig.formFields];
                      updatedFields[index].options[optionIndex].value = e.target.value;
                      updatedFields[index].options[optionIndex].label = e.target.value;
                      setFormConfig({ ...formConfig, formFields: updatedFields });
                    }}
                    className="input-field flex-1"
                    placeholder="Option value"
                  />
                  <button
                    onClick={() => removeOption(index, optionIndex)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            <button
              onClick={() => addOption(index)}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              + Add Option
            </button>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center">
        <button
          onClick={() => removeFormField(index)}
          className="text-red-500 hover:text-red-700 text-sm"
        >
          Remove Field
        </button>
      </div>
    </div>
  );

  const filteredPages = Array.isArray(landingPages) ? landingPages : [];

  const totalPagesCount = summary?.totalPages ?? total;
  const activePagesCount =
    summary?.activePages ??
    filteredPages.filter((lp) => lp.status === 'active').length;
  const inactivePagesCount =
    summary?.inactivePages ??
    filteredPages.filter((lp) => lp.status === 'inactive').length;
  const recentLeadsCount = summary?.recentLeads ?? 0;

  const onNextPage = () => {
    if (paginationInfo.next) setPage(paginationInfo.next.page);
  };

  const onPrevPage = () => {
    if (paginationInfo.prev) setPage(paginationInfo.prev.page);
  };

  const onPageSelect = (num) => setPage(num);
  const totalPaginationPages = Math.ceil(total / limit) || 1;

  const renderPageNumbers = () => {
    const pagesArr = [];
    for (let i = 1; i <= totalPaginationPages; i++) {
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

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Landing Pages
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage and monitor all landing pages in your system.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 shadow-sm transition-colors w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add Landing Page
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-blue-100/90 bg-gradient-to-br from-blue-50/70 via-white to-white p-4 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-lg bg-indigo-100/80 text-indigo-600 flex items-center justify-center shrink-0">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">Total Landing Pages</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">
              {Number(totalPagesCount).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-100/90 bg-gradient-to-br from-emerald-50/70 via-white to-white p-4 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-lg bg-emerald-100/90 text-emerald-600 flex items-center justify-center shrink-0">
            <Check className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">Active Pages</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">
              {Number(activePagesCount).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-rose-100/90 bg-gradient-to-br from-rose-50/70 via-white to-white p-4 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-lg bg-rose-100/90 text-rose-500 flex items-center justify-center shrink-0">
            <X className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-gray-500">Inactive Pages</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">
              {Number(inactivePagesCount).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-indigo-100/90 bg-gradient-to-br from-indigo-50/70 via-white to-white p-4 shadow-sm flex items-center gap-4">
          <div className="h-11 w-11 rounded-lg bg-indigo-100/80 text-indigo-600 flex items-center justify-center shrink-0">
            <BarChart2 className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-500">Recent Leads</p>
            <div className="flex items-baseline justify-between gap-2 mt-0.5">
              <p className="text-2xl font-bold text-gray-900">
                {Number(recentLeadsCount).toLocaleString()}
              </p>
              <span className="text-xs text-gray-400 whitespace-nowrap">
                Last 30 days
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 md:max-w-lg">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search landing pages..."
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

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Filter */}
          <div className="relative">
            <Filter className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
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
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <ChevronDown className="h-4 w-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Sort */}
          <div className="relative">
            <ArrowUpDown className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              aria-label="Sort landing pages"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="appearance-none pl-9 pr-9 py-2.5 text-sm bg-white border border-gray-200 rounded-lg shadow-sm text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name_asc">Name (A-Z)</option>
              <option value="name_desc">Name (Z-A)</option>
            </select>
            <ChevronDown className="h-4 w-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Landing Pages Table Card */}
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
                  Name
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  URL
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Status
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
              {filteredPages.map((lp) => {
                const pid = getId(lp);
                const isActive = lp.status === 'active';
                return (
                  <tr
                    key={pid}
                    className="hover:bg-blue-50/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-gray-900">
                        {lp.name}
                      </div>
                      {lp.description && (
                        <div
                          className="text-xs text-gray-500 mt-0.5 max-w-md truncate"
                          title={lp.description}
                        >
                          {lp.description}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <a
                        href={lp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 hover:underline max-w-xs sm:max-w-sm"
                        title={lp.url}
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{lp.url}</span>
                      </a>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full border ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                            : 'bg-rose-50 text-rose-700 border-rose-200/80'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isActive ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {lp.createdAt
                        ? new Date(lp.createdAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(lp)}
                          className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/60 transition-colors"
                          title="Edit landing page"
                          aria-label={`Edit ${lp.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          data-action-menu="true"
                          onClick={(e) => handleOpenMenu(e, lp)}
                          className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                          title="More actions"
                          aria-label={`More actions for ${lp.name}`}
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
        {!isFetching && filteredPages.length === 0 && (
          <div className="text-center py-12 px-4">
            <div className="mx-auto h-12 w-12 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mb-3">
              <Layers className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-semibold text-gray-900">
              No landing pages found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {debouncedSearchTerm || statusFilter !== 'all'
                ? 'Try adjusting your search or status filter.'
                : 'Get started by creating your first landing page.'}
            </p>
          </div>
        )}

        {/* Table Footer & Pagination */}
        <div className="border-t border-gray-100 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">
          <div className="text-sm text-gray-500">
            Showing <span className="font-medium text-gray-700">{filteredPages.length}</span> of{' '}
            <span className="font-medium text-gray-700">{total}</span> landing pages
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

      {/* Floating Row Actions Menu */}
      {openMenu && (
        <div
          data-action-menu="true"
          style={{
            position: 'fixed',
            top: openMenu.top,
            right: openMenu.right,
            transform: openMenu.openUp ? 'translateY(-100%)' : 'none',
          }}
          className="z-50 w-48 rounded-xl bg-white shadow-lg border border-gray-200 py-1.5 text-sm"
        >
          <button
            type="button"
            onClick={() => {
              const target = openMenu.page;
              setOpenMenu(null);
              setUtmConfig((prev) => ({
                ...prev,
                baseUrl: target.url,
                pageName: target.name,
              }));
              setShowUtmModal(true);
            }}
            className="w-full px-3.5 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2.5"
          >
            <Link2 className="h-4 w-4 text-blue-600" />
            Generate UTM Link
          </button>

          <button
            type="button"
            onClick={() => {
              const targetUrl = openMenu.page.url;
              setOpenMenu(null);
              handleCopyUrl(targetUrl);
            }}
            className="w-full px-3.5 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2.5"
          >
            <Copy className="h-4 w-4 text-gray-500" />
            Copy URL
          </button>

          <button
            type="button"
            disabled={togglingId === getId(openMenu.page)}
            onClick={() => {
              const target = openMenu.page;
              setOpenMenu(null);
              handleToggleStatus(target);
            }}
            className="w-full px-3.5 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 disabled:opacity-50"
          >
            <Power className="h-4 w-4 text-amber-600" />
            {openMenu.page.status === 'active' ? 'Deactivate' : 'Activate'}
          </button>

          <div className="my-1 border-t border-gray-100" />

          <button
            type="button"
            onClick={() => {
              const targetId = getId(openMenu.page);
              setOpenMenu(null);
              handleDelete(targetId);
            }}
            className="w-full px-3.5 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2.5"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      )}

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={closeModal}
            ></div>

            <div className="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {editingPage ? 'Edit Landing Page' : 'Create Landing Page'}
                    </h3>
                    <button
                      type="button"
                      onClick={closeModal}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Name</label>
                      <input
                        type="text"
                        {...register('name', { required: 'Name is required' })}
                        className={`input-field mt-1 ${errors.name ? 'border-red-500' : ''}`}
                        placeholder="Enter landing page name"
                      />
                      {errors.name && (
                        <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Description</label>
                      <textarea
                        {...register('description')}
                        rows={3}
                        className="input-field mt-1"
                        placeholder="Enter description"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">URL</label>
                      <input
                        type="url"
                        {...register('url', {
                          required: 'URL is required',
                          pattern: {
                            value: /^https?:\/\/.+/,
                            message: 'Please enter a valid URL starting with http:// or https://',
                          },
                        })}
                        className={`input-field mt-1 ${errors.url ? 'border-red-500' : ''}`}
                        placeholder="https://example.com"
                      />
                      {errors.url && (
                        <p className="mt-1 text-sm text-red-600">{errors.url.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Status</label>
                      <select
                        {...register('status')}
                        className="input-field mt-1"
                        defaultValue="active"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                  <button
                    type="submit"
                    className="btn-primary sm:w-auto"
                  >
                    {editingPage ? 'Update' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="btn-secondary sm:mt-0 sm:w-auto"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* UTM Generator Modal */}
      {showUtmModal && (() => {
        const generatedUtmUrl = utmConfig.baseUrl
          ? buildUtmUrl(utmConfig.baseUrl, {
              platform: utmConfig.platform,
              medium: utmConfig.medium,
              campaign: utmConfig.campaign,
            })
          : '';

        const closeUtmModal = () => {
          setShowUtmModal(false);
          setUtmCopied(false);
        };

        const handleCopyGeneratedUrl = () => {
          if (!generatedUtmUrl) return;
          navigator.clipboard
            .writeText(generatedUtmUrl)
            .then(() => {
              toast.success('Copied to clipboard');
              setUtmCopied(true);
              if (utmCopyTimeoutRef.current) {
                clearTimeout(utmCopyTimeoutRef.current);
              }
              utmCopyTimeoutRef.current = setTimeout(() => {
                setUtmCopied(false);
              }, 1800);
            })
            .catch(() => toast.error('Failed to copy'));
        };

        return (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 py-8 text-center sm:p-6">
              <div
                className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] transition-opacity"
                onClick={closeUtmModal}
              ></div>

              <div className="relative inline-block w-full max-w-2xl bg-white rounded-2xl text-left overflow-hidden shadow-2xl border border-slate-200/80 transform transition-all">
                {/* Modal Header */}
                <div className="px-6 pt-6 pb-5 border-b border-slate-100 bg-gradient-to-br from-blue-50/60 via-white to-white">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="h-11 w-11 rounded-xl bg-blue-100/80 text-blue-600 border border-blue-200/70 flex items-center justify-center shrink-0">
                        <Layers className="h-5 w-5" />
                      </div>
                      <div className="hidden sm:block h-11 w-px bg-slate-200 shrink-0" />
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                          Generate UTM Link
                        </h3>
                        <p className="mt-1 text-sm text-slate-500 leading-relaxed">
                          Create a shareable tracking URL with UTM parameters to measure traffic source, medium and campaign performance.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={closeUtmModal}
                      aria-label="Close UTM generator"
                      className="h-9 w-9 rounded-full border border-slate-200 bg-white text-slate-500 hover:text-slate-700 hover:bg-slate-50 flex items-center justify-center shrink-0 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {utmConfig.pageName && (
                    <div className="mt-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 px-3 py-1 text-xs font-medium">
                        <Tag className="h-3.5 w-3.5 text-blue-600" />
                        <span>Page:</span>
                        <span className="font-semibold truncate max-w-[240px]">
                          {utmConfig.pageName}
                        </span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Modal Body */}
                <div className="px-6 py-5 space-y-5">
                  {/* Base URL */}
                  <div>
                    <div className="flex items-center gap-2">
                      <Link2 className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-semibold text-slate-800">
                        Base URL
                      </span>
                    </div>
                    <p className="mt-0.5 mb-2 text-xs text-slate-500">
                      The landing page URL you want to track.
                    </p>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-700 font-mono break-all select-all">
                      {utmConfig.baseUrl || 'No URL selected'}
                    </div>
                  </div>

                  {/* UTM Parameters Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                        <Layers className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                        <span>Platform (utm_source)</span>
                      </label>
                      <p className="mt-0.5 mb-2 text-[11px] text-slate-500 leading-snug">
                        Traffic source, e.g. Facebook, Instagram.
                      </p>
                      <div className="relative">
                        <select
                          className="appearance-none w-full pl-3.5 pr-9 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
                          value={utmConfig.platform}
                          onChange={(e) =>
                            setUtmConfig((prev) => ({
                              ...prev,
                              platform: e.target.value,
                            }))
                          }
                        >
                          {PLATFORM_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="h-4 w-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                        <Megaphone className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                        <span>Medium (utm_medium)</span>
                      </label>
                      <p className="mt-0.5 mb-2 text-[11px] text-slate-500 leading-snug">
                        Channel type, e.g. social, cpc, email.
                      </p>
                      <input
                        type="text"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={utmConfig.medium}
                        onChange={(e) =>
                          setUtmConfig((prev) => ({
                            ...prev,
                            medium: e.target.value,
                          }))
                        }
                        placeholder="social"
                      />
                    </div>

                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                        <Target className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                        <span>Campaign (utm_campaign)</span>
                      </label>
                      <p className="mt-0.5 mb-2 text-[11px] text-slate-500 leading-snug">
                        Specific offer or promotion name.
                      </p>
                      <input
                        type="text"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={utmConfig.campaign}
                        onChange={(e) =>
                          setUtmConfig((prev) => ({
                            ...prev,
                            campaign: e.target.value,
                          }))
                        }
                        placeholder="e.g. holi_sale_2026"
                      />
                    </div>
                  </div>

                  {/* Generated URL */}
                  <div className="pt-4 border-t border-slate-100 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                      <label className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                        <Link2 className="h-4 w-4 text-blue-600" />
                        <span>Generated URL</span>
                      </label>
                      <span className="text-xs text-slate-400">
                        Use this link in your ads or social posts.
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        readOnly
                        value={generatedUtmUrl}
                        onClick={(e) => e.target.select()}
                        className="flex-1 px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-700 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <button
                        type="button"
                        onClick={handleCopyGeneratedUrl}
                        disabled={!generatedUtmUrl}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium shadow-sm transition-colors whitespace-nowrap"
                      >
                        {utmCopied ? (
                          <>
                            <Check className="h-4 w-4" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>Copy URL</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="bg-slate-50/80 border-t border-slate-100 px-6 py-3.5 flex justify-end">
                  <button
                    type="button"
                    onClick={closeUtmModal}
                    className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-sm font-medium text-slate-700 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Form Configuration Modal */}
      {showFormConfig && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={() => setShowFormConfig(null)}
            ></div>

            <div className="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-medium text-gray-900">
                    Configure Form Fields
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowFormConfig(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                {/* Default Fields Configuration */}
                <div className="mb-8">
                  <h4 className="text-md font-medium text-gray-700 mb-4">Default Fields</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {Object.entries(formConfig.includeDefaultFields).map(([field, enabled]) => (
                      <label key={field} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={(e) => {
                            setFormConfig({
                              ...formConfig,
                              includeDefaultFields: {
                                ...formConfig.includeDefaultFields,
                                [field]: e.target.checked,
                              },
                            });
                          }}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700 capitalize">
                          {field.replace(/([A-Z])/g, ' $1').trim()}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Custom Form Fields */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-md font-medium text-gray-700">Custom Form Fields</h4>
                    <button
                      type="button"
                      onClick={addFormField}
                      className="btn-primary text-sm"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Field
                    </button>
                  </div>

                  {/* New Field Form */}
                  <div className="border rounded-lg p-4 mb-4 bg-gray-50">
                    <h5 className="text-sm font-medium text-gray-700 mb-3">Add New Field</h5>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Field Name</label>
                        <input
                          type="text"
                          value={newField.name}
                          onChange={(e) => setNewField({ ...newField, name: e.target.value })}
                          className="input-field"
                          placeholder="e.g., budget, project_type"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Display Label</label>
                        <input
                          type="text"
                          value={newField.label}
                          onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                          className="input-field"
                          placeholder="e.g., Budget, Project Type"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Field Type</label>
                        <select
                          value={newField.type}
                          onChange={(e) => setNewField({ ...newField, type: e.target.value })}
                          className="input-field"
                        >
                          <option value="text">Text</option>
                          <option value="email">Email</option>
                          <option value="phone">Phone</option>
                          <option value="textarea">Text Area</option>
                          <option value="select">Select</option>
                          <option value="checkbox">Checkbox</option>
                          <option value="radio">Radio</option>
                          <option value="number">Number</option>
                          <option value="date">Date</option>
                          <option value="url">URL</option>
                        </select>
                      </div>
                    </div>
                    <div className="flex items-center mt-3">
                      <input
                        type="checkbox"
                        checked={newField.required}
                        onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-600">Required field</span>
                    </div>
                  </div>

                  {/* Existing Fields */}
                  {formConfig.formFields.map((field, index) => renderFormFieldEditor(field, index))}
                </div>
              </div>

              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  onClick={saveFormConfig}
                  className="btn-primary sm:ml-3 sm:w-auto"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Configuration
                </button>
                <button
                  type="button"
                  onClick={() => setShowFormConfig(null)}
                  className="btn-secondary sm:mt-0 sm:w-auto"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPages;
